<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\Historique;
use Illuminate\Http\Request;

class HistoriqueController extends Controller
{
    public function index(Request $request)
    {
        $query = Historique::with('user')->orderByDesc('created_at');
        if ($request->search) {
            $s = $request->search;
            $query->where(fn($q) => $q->where('entite_nom', 'like', "%$s%")->orWhere('description', 'like', "%$s%"));
        }
        if ($request->action) $query->where('action', $request->action);
        if ($request->user_id) $query->where('user_id', $request->user_id);
        if ($request->date_debut) $query->whereDate('created_at', '>=', $request->date_debut);
        if ($request->date_fin) $query->whereDate('created_at', '<=', $request->date_fin);
        return response()->json($query->paginate($request->get('per_page', 20)));
    }
}
