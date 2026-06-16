<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\Notification;
use Illuminate\Http\Request;

class NotificationController extends Controller
{
    public function index(Request $request)
    {
        $query = Notification::where('user_id', auth()->id())->orderByDesc('created_at');
        if ($request->has('non_lues')) $query->where('lue', false);
        return response()->json($query->paginate($request->get('per_page', 20)));
    }

    public function marquerLue(Notification $notification)
    {
        if ($notification->user_id !== auth()->id()) abort(403);
        $notification->update(['lue' => true, 'lue_at' => now()]);
        return response()->json(['message' => 'Notification marquée comme lue.']);
    }

    public function marquerToutesLues()
    {
        Notification::where('user_id', auth()->id())->where('lue', false)
            ->update(['lue' => true, 'lue_at' => now()]);
        return response()->json(['message' => 'Toutes les notifications marquées comme lues.']);
    }

    public function destroy(Notification $notification)
    {
        if ($notification->user_id !== auth()->id()) abort(403);
        $notification->delete();
        return response()->json(['message' => 'Notification supprimée.']);
    }

    public function countNonLues()
    {
        return response()->json(['count' => Notification::where('user_id', auth()->id())->where('lue', false)->count()]);
    }
}
