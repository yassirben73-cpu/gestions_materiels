<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\Categorie;
use Illuminate\Http\Request;

class CategorieController extends Controller
{
    public function index()
    {
        return response()->json(Categorie::withCount('materiels')->orderBy('nom')->get());
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'nom' => 'required|string|max:255',
            'code' => 'required|string|unique:categories',
            'icone' => 'nullable|string|max:50',
            'description' => 'nullable|string',
        ]);
        return response()->json(Categorie::create($validated), 201);
    }

    public function update(Request $request, Categorie $categorie)
    {
        $validated = $request->validate([
            'nom' => 'required|string|max:255',
            'code' => 'required|string|unique:categories,code,' . $categorie->id,
            'icone' => 'nullable|string|max:50',
            'description' => 'nullable|string',
        ]);
        $categorie->update($validated);
        return response()->json($categorie);
    }

    public function destroy(Categorie $categorie)
    {
        if ($categorie->materiels()->exists()) {
            return response()->json(['message' => 'Cette catégorie contient des matériels.'], 422);
        }
        $categorie->delete();
        return response()->json(['message' => 'Catégorie supprimée.']);
    }
}
