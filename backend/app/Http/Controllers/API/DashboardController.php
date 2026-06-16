<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\{Materiel, Salle, Fournisseur, User, Affectation, Approvisionnement, Historique, Reservation};
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class DashboardController extends Controller
{
    public function index(Request $request)
    {
        $stats = [
            'total_materiels' => Materiel::count(),
            'materiels_disponibles' => Materiel::where('statut', 'disponible')->count(),
            'materiels_affectes' => Materiel::where('statut', 'affecte')->count(),
            'materiels_en_reparation' => Materiel::where('statut', 'en_reparation')->count(),
            'materiels_retires' => Materiel::where('statut', 'retire')->count(),
            'total_salles' => Salle::count(),
            'salles_actives' => Salle::where('statut', 'active')->count(),
            'total_fournisseurs' => Fournisseur::where('statut', 'actif')->count(),
            'total_utilisateurs' => User::where('actif', true)->count(),
            'affectations_en_cours' => Affectation::where('statut', 'en_cours')->count(),
            'affectations_en_retard' => Affectation::where('statut', 'en_cours')
                ->whereNotNull('date_retour_prevue')
                ->where('date_retour_prevue', '<', now()->toDateString())
                ->count(),
            'reservations_en_attente' => Reservation::where('statut', 'en_attente')->count(),
        ];

        // Matériels par catégorie
        $materielsByCategorie = Materiel::select('categories.nom', DB::raw('count(*) as total'))
            ->join('categories', 'materiels.categorie_id', '=', 'categories.id')
            ->groupBy('categories.id', 'categories.nom')
            ->orderByDesc('total')
            ->get();

        // Matériels par état
        $materielsByEtat = Materiel::select('etat', DB::raw('count(*) as total'))
            ->groupBy('etat')
            ->get();

        // Matériels par statut
        $materielsByStatut = Materiel::select('statut', DB::raw('count(*) as total'))
            ->groupBy('statut')
            ->get();

        // Activités récentes
        $activitesRecentes = Historique::with('user')
            ->orderByDesc('created_at')
            ->limit(10)
            ->get()
            ->map(fn($h) => [
                'id' => $h->id,
                'action' => $h->action,
                'entite_nom' => $h->entite_nom,
                'description' => $h->description,
                'user' => $h->user ? ['name' => $h->user->name, 'role' => $h->user->role] : null,
                'date' => $h->created_at->diffForHumans(),
                'created_at' => $h->created_at,
            ]);

        // Affectations en retard
        $affectationsRetard = Affectation::with(['materiel', 'beneficiaire', 'salle'])
            ->where('statut', 'en_cours')
            ->whereNotNull('date_retour_prevue')
            ->where('date_retour_prevue', '<', now()->toDateString())
            ->orderBy('date_retour_prevue')
            ->limit(5)
            ->get();

        // Garanties expirant bientôt (30 jours)
        $garantiesExpirantes = Materiel::whereNotNull('date_garantie')
            ->whereDate('date_garantie', '>=', now()->toDateString())
            ->whereDate('date_garantie', '<=', now()->addDays(30)->toDateString())
            ->with(['categorie', 'salle'])
            ->orderBy('date_garantie')
            ->limit(5)
            ->get();

        // Approvisionnements récents
        $approsRecents = Approvisionnement::with('fournisseur')
            ->orderByDesc('created_at')
            ->limit(5)
            ->get();

        // Evolution mensuelle materiels (12 mois)
        $evolutionMensuelle = Materiel::select(
            DB::raw('YEAR(created_at) as annee'),
            DB::raw('MONTH(created_at) as mois'),
            DB::raw('COUNT(*) as total')
        )
            ->where('created_at', '>=', now()->subMonths(12))
            ->groupBy('annee', 'mois')
            ->orderBy('annee')
            ->orderBy('mois')
            ->get();

        return response()->json([
            'stats' => $stats,
            'materiels_by_categorie' => $materielsByCategorie,
            'materiels_by_etat' => $materielsByEtat,
            'materiels_by_statut' => $materielsByStatut,
            'activites_recentes' => $activitesRecentes,
            'affectations_retard' => $affectationsRetard,
            'garanties_expirantes' => $garantiesExpirantes,
            'appros_recents' => $approsRecents,
            'evolution_mensuelle' => $evolutionMensuelle,
        ]);
    }
}
