<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\API\{
    AuthController, DashboardController, MaterielController,
    SalleController, FournisseurController, UserController,
    AffectationController, ApprovisionnementController,
    NotificationController, HistoriqueController, CategorieController
};

// Auth public
Route::post('/login', [AuthController::class, 'login'])->name('login');

// Protected routes
Route::middleware('auth:sanctum')->group(function () {

    // Auth
    Route::get('/me', [AuthController::class, 'me']);
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::put('/profile', [AuthController::class, 'updateProfile']);

    // Dashboard
    Route::get('/dashboard', [DashboardController::class, 'index']);

    // Categories
    Route::apiResource('categories', CategorieController::class)->except(['show']);

    // Materiels
    Route::get('/materiels/export/pdf', [MaterielController::class, 'exportPdf']);
    Route::get('/materiels/export/excel', [MaterielController::class, 'exportExcel']);
    Route::apiResource('materiels', MaterielController::class);

    // Salles
    Route::apiResource('salles', SalleController::class);

    // Fournisseurs
    Route::apiResource('fournisseurs', FournisseurController::class);

    // Users - Admin only
    Route::middleware('role:admin')->group(function () {
        Route::apiResource('users', UserController::class);
        Route::patch('/users/{user}/toggle-actif', [UserController::class, 'toggleActif']);
    });

    // Affectations
    Route::post('/affectations/{affectation}/retour', [AffectationController::class, 'retour']);
    Route::apiResource('affectations', AffectationController::class)->except(['update']);

    // Approvisionnements
    Route::apiResource('approvisionnements', ApprovisionnementController::class);

    // Notifications
    Route::get('/notifications', [NotificationController::class, 'index']);
    Route::get('/notifications/count', [NotificationController::class, 'countNonLues']);
    Route::post('/notifications/marquer-toutes-lues', [NotificationController::class, 'marquerToutesLues']);
    Route::patch('/notifications/{notification}/lue', [NotificationController::class, 'marquerLue']);
    Route::delete('/notifications/{notification}', [NotificationController::class, 'destroy']);

    // Historique
    Route::get('/historiques', [HistoriqueController::class, 'index']);
});
