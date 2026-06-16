<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;

class Reservation extends Model {
    protected $fillable = ['materiel_id','user_id','salle_id','date_debut','date_fin','statut','motif','commentaire_admin'];
    protected $casts = ['date_debut' => 'datetime', 'date_fin' => 'datetime'];

    public function materiel() { return $this->belongsTo(Materiel::class); }
    public function user() { return $this->belongsTo(User::class); }
    public function salle() { return $this->belongsTo(Salle::class); }
}
