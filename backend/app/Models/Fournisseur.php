<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Fournisseur extends Model {
    use SoftDeletes;
    protected $fillable = ['nom','contact','email','telephone','adresse','ville','pays','site_web','statut','notes'];
    
    public function materiels() { return $this->hasMany(Materiel::class); }
    public function approvisionnements() { return $this->hasMany(Approvisionnement::class); }
}
