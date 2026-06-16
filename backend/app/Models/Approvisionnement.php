<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;

class Approvisionnement extends Model {
    protected $fillable = ['reference','fournisseur_id','user_id','date_commande','date_livraison','statut','montant_total','notes'];
    protected $casts = ['date_commande' => 'date', 'date_livraison' => 'date', 'montant_total' => 'decimal:2'];

    public function fournisseur() { return $this->belongsTo(Fournisseur::class); }
    public function user() { return $this->belongsTo(User::class); }
    public function items() { return $this->hasMany(ApprovisionnementMateriel::class); }
}

// ----

namespace App\Models;
use Illuminate\Database\Eloquent\Model;

class ApprovisionnementMateriel extends Model {
    public $timestamps = false;
    protected $table = 'approvisionnement_materiels';
    protected $fillable = ['approvisionnement_id','materiel_id','designation','quantite','prix_unitaire','total'];
    protected $casts = ['prix_unitaire' => 'decimal:2', 'total' => 'decimal:2'];

    public function approvisionnement() { return $this->belongsTo(Approvisionnement::class); }
    public function materiel() { return $this->belongsTo(Materiel::class); }
}
