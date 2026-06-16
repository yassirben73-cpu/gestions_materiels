<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\{User, Historique};
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

class UserController extends Controller
{
    public function index(Request $request)
    {
        $query = User::query();
        if ($request->search) {
            $s = $request->search;
            $query->where(fn($q) => $q->where('name', 'like', "%$s%")->orWhere('email', 'like', "%$s%"));
        }
        if ($request->role) $query->where('role', $request->role);
        if (isset($request->actif)) $query->where('actif', $request->boolean('actif'));
        return response()->json($query->orderBy('name')->paginate($request->get('per_page', 15)));
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|email|unique:users',
            'password' => 'required|string|min:6',
            'role' => 'required|in:admin,technicien,utilisateur',
            'telephone' => 'nullable|string|max:20',
            'etablissement_id' => 'nullable|exists:etablissements,id',
            'actif' => 'boolean',
        ]);
        $validated['password'] = Hash::make($validated['password']);
        $user = User::create($validated);
        Historique::log('creation', $user, "Création utilisateur: {$user->name}");
        return response()->json($user, 201);
    }

    public function show(User $user)
    {
        return response()->json($user->load('etablissement'));
    }

    public function update(Request $request, User $user)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|email|unique:users,email,' . $user->id,
            'role' => 'required|in:admin,technicien,utilisateur',
            'telephone' => 'nullable|string|max:20',
            'etablissement_id' => 'nullable|exists:etablissements,id',
            'actif' => 'boolean',
            'password' => 'nullable|string|min:6',
        ]);
        if (isset($validated['password'])) {
            $validated['password'] = Hash::make($validated['password']);
        } else {
            unset($validated['password']);
        }
        $old = $user->toArray();
        $user->update($validated);
        Historique::log('modification', $user, "Modification utilisateur: {$user->name}", $old, $user->toArray());
        return response()->json($user->fresh());
    }

    public function destroy(User $user)
    {
        if ($user->id === auth()->id()) {
            return response()->json(['message' => 'Impossible de supprimer votre propre compte.'], 422);
        }
        Historique::log('suppression', $user, "Suppression utilisateur: {$user->name}");
        $user->delete();
        return response()->json(['message' => 'Utilisateur supprimé.']);
    }

    public function toggleActif(User $user)
    {
        $user->update(['actif' => !$user->actif]);
        $action = $user->actif ? 'activé' : 'désactivé';
        Historique::log('statut', $user, "Utilisateur {$action}: {$user->name}");
        return response()->json(['actif' => $user->actif, 'message' => "Utilisateur {$action}."]);
    }
}
