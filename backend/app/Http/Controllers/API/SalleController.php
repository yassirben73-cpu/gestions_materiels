<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\{Salle, Historique};
use Illuminate\Http\Request;

class SalleController extends Controller
{
    public function index(Request $request)
    {
        $query = Salle::with('etablissement')->withCount('materiels');
        if ($request->search) {
            $s = $request->search;
            $query->where(fn($q) => $q->where('nom', 'like', "%$s%")->orWhere('code', 'like', "%$s%"));
        }
        if ($request->statut) $query->where('statut', $request->statut);
        if ($request->type) $query->where('type', $request->type);
        return response()->json($query->orderBy('nom')->paginate($request->get('per_page', 15)));
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'etablissement_id' => 'required|exists:etablissements,id',
            'nom' => 'required|string|max:255',
            'code' => 'required|string|unique:salles',
            'type' => 'required|in:salle_de_classe,laboratoire,bureau,amphi,autre',
            'capacite' => 'nullable|integer|min:0',
            'batiment' => 'nullable|string|max:100',
            'etage' => 'nullable|string|max:50',
            'statut' => 'required|in:active,inactive,en_travaux',
            'description' => 'nullable|string',
        ]);
        $salle = Salle::create($validated);
        Historique::log('creation', $salle, "Création de la salle: {$salle->nom}");
        return response()->json($salle->load('etablissement'), 201);
    }

    public function show(Salle $salle)
    {
        return response()->json($salle->load(['etablissement', 'materiels.categorie'])->loadCount('materiels'));
    }

    public function update(Request $request, Salle $salle)
    {
        $validated = $request->validate([
            'etablissement_id' => 'required|exists:etablissements,id',
            'nom' => 'required|string|max:255',
            'code' => 'required|string|unique:salles,code,' . $salle->id,
            'type' => 'required|in:salle_de_classe,laboratoire,bureau,amphi,autre',
            'capacite' => 'nullable|integer|min:0',
            'batiment' => 'nullable|string|max:100',
            'etage' => 'nullable|string|max:50',
            'statut' => 'required|in:active,inactive,en_travaux',
            'description' => 'nullable|string',
        ]);
        $old = $salle->toArray();
        $salle->update($validated);
        Historique::log('modification', $salle, "Modification de la salle: {$salle->nom}", $old, $salle->toArray());
        return response()->json($salle->load('etablissement'));
    }

    public function destroy(Salle $salle)
    {
        if ($salle->materiels()->exists()) {
            return response()->json(['message' => 'Cette salle contient des matériels.'], 422);
        }
        Historique::log('suppression', $salle, "Suppression de la salle: {$salle->nom}");
        $salle->delete();
        return response()->json(['message' => 'Salle supprimée.']);
    }
}
