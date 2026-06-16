<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\{Approvisionnement, ApprovisionnementMateriel, Historique};
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class ApprovisionnementController extends Controller
{
    public function index(Request $request)
    {
        $query = Approvisionnement::with(['fournisseur', 'user'])->withCount('items');
        if ($request->search) {
            $s = $request->search;
            $query->where(fn($q) => $q->where('reference', 'like', "%$s%")
                ->orWhereHas('fournisseur', fn($fq) => $fq->where('nom', 'like', "%$s%")));
        }
        if ($request->statut) $query->where('statut', $request->statut);
        if ($request->fournisseur_id) $query->where('fournisseur_id', $request->fournisseur_id);
        return response()->json($query->orderByDesc('date_commande')->paginate($request->get('per_page', 15)));
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'fournisseur_id' => 'required|exists:fournisseurs,id',
            'date_commande' => 'required|date',
            'date_livraison' => 'nullable|date',
            'statut' => 'required|in:en_attente,livre,partiel,annule',
            'notes' => 'nullable|string',
            'items' => 'required|array|min:1',
            'items.*.designation' => 'required|string',
            'items.*.quantite' => 'required|integer|min:1',
            'items.*.prix_unitaire' => 'required|numeric|min:0',
            'items.*.materiel_id' => 'nullable|exists:materiels,id',
        ]);

        $validated['reference'] = 'APPRO-' . strtoupper(Str::random(8));
        $validated['user_id'] = auth()->id();

        $items = $validated['items'];
        unset($validated['items']);

        $total = collect($items)->sum(fn($i) => $i['quantite'] * $i['prix_unitaire']);
        $validated['montant_total'] = $total;

        $appro = Approvisionnement::create($validated);

        foreach ($items as $item) {
            $item['total'] = $item['quantite'] * $item['prix_unitaire'];
            $appro->items()->create($item);
        }

        // Si livré, mettre à jour les quantités
        if ($appro->statut === 'livre') {
            $this->appliquerLivraison($appro);
        }

        Historique::log('creation', $appro, "Approvisionnement créé: {$appro->reference}");
        return response()->json($appro->load(['fournisseur', 'user', 'items.materiel']), 201);
    }

    public function show(Approvisionnement $approvisionnement)
    {
        return response()->json($approvisionnement->load(['fournisseur', 'user', 'items.materiel']));
    }

    public function update(Request $request, Approvisionnement $approvisionnement)
    {
        $validated = $request->validate([
            'fournisseur_id' => 'required|exists:fournisseurs,id',
            'date_commande' => 'required|date',
            'date_livraison' => 'nullable|date',
            'statut' => 'required|in:en_attente,livre,partiel,annule',
            'notes' => 'nullable|string',
        ]);

        $ancienStatut = $approvisionnement->statut;
        $approvisionnement->update($validated);

        if ($ancienStatut !== 'livre' && $validated['statut'] === 'livre') {
            $this->appliquerLivraison($approvisionnement);
        }

        Historique::log('modification', $approvisionnement, "Approvisionnement modifié: {$approvisionnement->reference}");
        return response()->json($approvisionnement->load(['fournisseur', 'user', 'items.materiel']));
    }

    public function destroy(Approvisionnement $approvisionnement)
    {
        if ($approvisionnement->statut === 'livre') {
            return response()->json(['message' => 'Impossible de supprimer un approvisionnement livré.'], 422);
        }
        Historique::log('suppression', $approvisionnement, "Suppression approvisionnement: {$approvisionnement->reference}");
        $approvisionnement->items()->delete();
        $approvisionnement->delete();
        return response()->json(['message' => 'Approvisionnement supprimé.']);
    }

    private function appliquerLivraison(Approvisionnement $appro): void
    {
        foreach ($appro->items as $item) {
            if ($item->materiel_id) {
                $materiel = $item->materiel;
                $materiel->increment('quantite', $item->quantite);
                $materiel->increment('quantite_disponible', $item->quantite);
                if ($materiel->statut === 'retire') {
                    $materiel->update(['statut' => 'disponible']);
                }
            }
        }
    }
}
