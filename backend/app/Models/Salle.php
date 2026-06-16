<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Salle extends Model {
    use SoftDeletes;
    protected $fillable = ['etablissement_id','nom','code','type','capacite','batiment','etage','statut','description'];
    
    public function etablissement() { return $this->belongsTo(Etablissement::class); }
    public function materiels() { return $this->hasMany(Materiel::class); }
    public function affectations() { return $this->hasMany(Affectation::class); }
    public function reservations() { return $this->hasMany(Reservation::class); }
    
    public function getNombreMaterielsAttribute() { return $this->materiels()->count(); }
}
