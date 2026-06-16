<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\{Affectation, Materiel, Historique, Notification, User};
use Illuminate\Http\Request;

class AffectationController extends Controller
{
    public function index(Request $request)
    {
        $query = Affectation::with(['materiel.categorie', 'salle', 'user', 'beneficiaire']);
        if ($request->search) {
            $s = $request->search;
            $query->whereHas('materiel', fn($q) => $q->where('nom', 'like', "%$s%")->orWhere('reference', 'like', "%$s%"));
        }
        if ($request->statut) $query->where('statut', $request->statut);
        if ($request->materiel_id) $query->where('materiel_id', $request->materiel_id);
        if ($request->salle_id) $query->where('salle_id', $request->salle_id);
        if ($request->date_debut) $query->whereDate('date_affectation', '>=', $request->date_debut);
        if ($request->date_fin) $query->whereDate('date_affectation', '<=', $request->date_fin);
        return response()->json($query->orderByDesc('created_at')->paginate($request->get('per_page', 15)));
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'materiel_id' => 'required|exists:materiels,id',
            'salle_id' => 'nullable|exists:salles,id',
            'beneficiaire_id' => 'nullable|exists:users,id',
            'quantite' => 'required|integer|min:1',
            'date_affectation' => 'required|date',
            'date_retour_prevue' => 'nullable|date|after_or_equal:date_affectation',
            'motif' => 'nullable|string',
            'observations' => 'nullable|string',
        ]);

        $materiel = Materiel::findOrFail($validated['materiel_id']);
        if ($materiel->quantite_disponible < $validated['quantite']) {
            return response()->json(['message' => "Quantité disponible insuffisante. Disponible: {$materiel->quantite_disponible}"], 422);
        }

        $validated['user_id'] = auth()->id();
        $validated['statut'] = 'en_cours';

        $affectation = Affectation::create($validated);

        // Mettre à jour la quantité disponible et le statut
        $newDispo = $materiel->quantite_disponible - $validated['quantite'];
        $materiel->update([
            'quantite_disponible' => $newDispo,
            'statut' => $newDispo == 0 ? 'affecte' : 'disponible',
        ]);

        Historique::log('affectation', $materiel, "Matériel affecté: {$materiel->nom} (qté: {$validated['quantite']})");

        // Notification au bénéficiaire
        if ($affectation->beneficiaire_id) {
            Notification::envoyer(
                $affectation->beneficiaire_id,
                'Matériel affecté',
                "Le matériel \"{$materiel->nom}\" vous a été affecté.",
                'info',
                "/affectations/{$affectation->id}"
            );
        }

        return response()->json($affectation->load(['materiel', 'salle', 'user', 'beneficiaire']), 201);
    }

    public function show(Affectation $affectation)
    {
        return response()->json($affectation->load(['materiel.categorie', 'salle', 'user', 'beneficiaire']));
    }

    public function retour(Request $request, Affectation $affectation)
    {
        if ($affectation->statut !== 'en_cours') {
            return response()->json(['message' => 'Cette affectation est déjà clôturée.'], 422);
        }

        $request->validate([
            'date_retour_effective' => 'required|date',
            'observations' => 'nullable|string',
            'etat_retour' => 'nullable|in:neuf,bon,moyen,mauvais,hors_service',
        ]);

        $affectation->update([
            'statut' => 'retourne',
            'date_retour_effective' => $request->date_retour_effective,
            'observations' => $request->observations,
        ]);

        $materiel = $affectation->materiel;
        $newDispo = $materiel->quantite_disponible + $affectation->quantite;
        $updates = ['quantite_disponible' => $newDispo];
        if ($newDispo > 0) $updates['statut'] = 'disponible';
        if ($request->etat_retour) $updates['etat'] = $request->etat_retour;
        $materiel->update($updates);

        Historique::log('retour', $materiel, "Retour matériel: {$materiel->nom} (qté: {$affectation->quantite})");

        if ($affectation->beneficiaire_id) {
            Notification::envoyer($affectation->beneficiaire_id, 'Retour enregistré', "Le retour du matériel \"{$materiel->nom}\" a été enregistré.", 'success');
        }

        return response()->json($affectation->load(['materiel', 'salle', 'user', 'beneficiaire']));
    }

    public function destroy(Affectation $affectation)
    {
        if ($affectation->statut === 'en_cours') {
            return response()->json(['message' => 'Impossible de supprimer une affectation en cours.'], 422);
        }
        $affectation->delete();
        return response()->json(['message' => 'Affectation supprimée.']);
    }
}
