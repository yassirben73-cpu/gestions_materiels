<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\{Fournisseur, Historique};
use Illuminate\Http\Request;

class FournisseurController extends Controller
{
    public function index(Request $request)
    {
        $query = Fournisseur::withCount('materiels');
        if ($request->search) {
            $s = $request->search;
            $query->where(fn($q) => $q->where('nom', 'like', "%$s%")->orWhere('email', 'like', "%$s%")->orWhere('contact', 'like', "%$s%"));
        }
        if ($request->statut) $query->where('statut', $request->statut);
        return response()->json($query->orderBy('nom')->paginate($request->get('per_page', 15)));
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'nom' => 'required|string|max:255',
            'contact' => 'nullable|string|max:100',
            'email' => 'nullable|email|unique:fournisseurs',
            'telephone' => 'nullable|string|max:20',
            'adresse' => 'nullable|string',
            'ville' => 'nullable|string|max:100',
            'pays' => 'nullable|string|max:100',
            'site_web' => 'nullable|url|max:255',
            'statut' => 'required|in:actif,inactif',
            'notes' => 'nullable|string',
        ]);
        $f = Fournisseur::create($validated);
        Historique::log('creation', $f, "Nouveau fournisseur: {$f->nom}");
        return response()->json($f, 201);
    }

    public function show(Fournisseur $fournisseur)
    {
        return response()->json($fournisseur->load(['materiels.categorie', 'approvisionnements'])->loadCount('materiels'));
    }

    public function update(Request $request, Fournisseur $fournisseur)
    {
        $validated = $request->validate([
            'nom' => 'required|string|max:255',
            'contact' => 'nullable|string|max:100',
            'email' => 'nullable|email|unique:fournisseurs,email,' . $fournisseur->id,
            'telephone' => 'nullable|string|max:20',
            'adresse' => 'nullable|string',
            'ville' => 'nullable|string|max:100',
            'pays' => 'nullable|string|max:100',
            'site_web' => 'nullable|url|max:255',
            'statut' => 'required|in:actif,inactif',
            'notes' => 'nullable|string',
        ]);
        $old = $fournisseur->toArray();
        $fournisseur->update($validated);
        Historique::log('modification', $fournisseur, "Modification fournisseur: {$fournisseur->nom}", $old, $fournisseur->toArray());
        return response()->json($fournisseur);
    }

    public function destroy(Fournisseur $fournisseur)
    {
        if ($fournisseur->materiels()->exists()) {
            return response()->json(['message' => 'Ce fournisseur a des matériels associés.'], 422);
        }
        Historique::log('suppression', $fournisseur, "Suppression fournisseur: {$fournisseur->nom}");
        $fournisseur->delete();
        return response()->json(['message' => 'Fournisseur supprimé.']);
    }
}
