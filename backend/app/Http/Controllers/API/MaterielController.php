<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\{Materiel, Historique, Notification, User};
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Maatwebsite\Excel\Facades\Excel;
use Barryvdh\DomPDF\Facade\Pdf;

class MaterielController extends Controller
{
    public function index(Request $request)
    {
        $query = Materiel::with(['categorie', 'salle', 'fournisseur']);

        // Recherche
        if ($request->search) {
            $s = $request->search;
            $query->where(fn($q) => $q
                ->where('nom', 'like', "%$s%")
                ->orWhere('reference', 'like', "%$s%")
                ->orWhere('numero_serie', 'like', "%$s%")
            );
        }

        // Filtres
        if ($request->categorie_id) $query->where('categorie_id', $request->categorie_id);
        if ($request->salle_id) $query->where('salle_id', $request->salle_id);
        if ($request->fournisseur_id) $query->where('fournisseur_id', $request->fournisseur_id);
        if ($request->etat) $query->where('etat', $request->etat);
        if ($request->statut) $query->where('statut', $request->statut);
        if ($request->date_debut) $query->whereDate('date_achat', '>=', $request->date_debut);
        if ($request->date_fin) $query->whereDate('date_achat', '<=', $request->date_fin);

        // Tri
        $sortField = $request->get('sort_by', 'created_at');
        $sortDir = $request->get('sort_dir', 'desc');
        $allowedSorts = ['nom', 'reference', 'etat', 'statut', 'quantite', 'date_achat', 'created_at'];
        if (in_array($sortField, $allowedSorts)) {
            $query->orderBy($sortField, $sortDir);
        }

        $perPage = min($request->get('per_page', 15), 100);
        $materiels = $query->paginate($perPage);

        return response()->json($materiels);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'nom' => 'required|string|max:255',
            'reference' => 'required|string|unique:materiels',
            'numero_serie' => 'nullable|string|max:100',
            'categorie_id' => 'required|exists:categories,id',
            'salle_id' => 'nullable|exists:salles,id',
            'fournisseur_id' => 'nullable|exists:fournisseurs,id',
            'etat' => 'required|in:neuf,bon,moyen,mauvais,hors_service',
            'statut' => 'required|in:disponible,affecte,en_reparation,retire',
            'quantite' => 'required|integer|min:1',
            'quantite_disponible' => 'nullable|integer|min:0',
            'prix_achat' => 'nullable|numeric|min:0',
            'date_achat' => 'nullable|date',
            'date_garantie' => 'nullable|date',
            'description' => 'nullable|string',
            'remarque' => 'nullable|string',
            'image' => 'nullable|image|mimes:jpeg,png,jpg,gif,webp|max:5120',
        ]);

        if ($request->hasFile('image')) {
            $validated['image'] = $request->file('image')->store('materiels', 'public');
        }

        $validated['quantite_disponible'] = $validated['quantite_disponible'] ?? $validated['quantite'];

        $materiel = Materiel::create($validated);
        Historique::log('creation', $materiel, "Création du matériel: {$materiel->nom}");

        // Notifications aux admins
        $this->notifyAdmins("Nouveau matériel ajouté", "Le matériel {$materiel->nom} (réf: {$materiel->reference}) a été ajouté.", 'success');

        return response()->json($materiel->load(['categorie', 'salle', 'fournisseur']), 201);
    }

    public function show(Materiel $materiel)
    {
        return response()->json($materiel->load(['categorie', 'salle', 'fournisseur', 'affectations.user', 'affectations.beneficiaire']));
    }

    public function update(Request $request, Materiel $materiel)
    {
        $validated = $request->validate([
            'nom' => 'required|string|max:255',
            'reference' => 'required|string|unique:materiels,reference,' . $materiel->id,
            'numero_serie' => 'nullable|string|max:100',
            'categorie_id' => 'required|exists:categories,id',
            'salle_id' => 'nullable|exists:salles,id',
            'fournisseur_id' => 'nullable|exists:fournisseurs,id',
            'etat' => 'required|in:neuf,bon,moyen,mauvais,hors_service',
            'statut' => 'required|in:disponible,affecte,en_reparation,retire',
            'quantite' => 'required|integer|min:1',
            'quantite_disponible' => 'nullable|integer|min:0',
            'prix_achat' => 'nullable|numeric|min:0',
            'date_achat' => 'nullable|date',
            'date_garantie' => 'nullable|date',
            'description' => 'nullable|string',
            'remarque' => 'nullable|string',
            'image' => 'nullable|image|mimes:jpeg,png,jpg,gif,webp|max:5120',
        ]);

        $old = $materiel->toArray();

        if ($request->hasFile('image')) {
            if ($materiel->image) Storage::disk('public')->delete($materiel->image);
            $validated['image'] = $request->file('image')->store('materiels', 'public');
        }

        $materiel->update($validated);
        Historique::log('modification', $materiel, "Modification du matériel: {$materiel->nom}", $old, $materiel->toArray());

        return response()->json($materiel->load(['categorie', 'salle', 'fournisseur']));
    }

    public function destroy(Materiel $materiel)
    {
        // Vérifier pas d'affectations actives
        if ($materiel->affectations()->where('statut', 'en_cours')->exists()) {
            return response()->json(['message' => 'Ce matériel a des affectations en cours.'], 422);
        }

        Historique::log('suppression', $materiel, "Suppression du matériel: {$materiel->nom}");
        if ($materiel->image) Storage::disk('public')->delete($materiel->image);
        $materiel->delete();

        return response()->json(['message' => 'Matériel supprimé avec succès.']);
    }

    public function exportPdf(Request $request)
    {
        $materiels = Materiel::with(['categorie', 'salle', 'fournisseur'])->get();
        $pdf = Pdf::loadView('exports.materiels-pdf', compact('materiels'));
        return $pdf->download('materiels-' . now()->format('Y-m-d') . '.pdf');
    }

    public function exportExcel(Request $request)
    {
        return Excel::download(new \App\Exports\MaterielsExport(), 'materiels-' . now()->format('Y-m-d') . '.xlsx');
    }

    private function notifyAdmins(string $titre, string $message, string $type = 'info'): void
    {
        User::where('role', 'admin')->each(fn($u) => Notification::envoyer($u->id, $titre, $message, $type));
    }
}
