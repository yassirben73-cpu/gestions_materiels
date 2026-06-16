<?php
// app/Models/Etablissement.php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;

class Etablissement extends Model {
    protected $fillable = ['nom','adresse','telephone','email','logo'];
    public function salles() { return $this->hasMany(Salle::class); }
    public function users() { return $this->hasMany(User::class); }
}
