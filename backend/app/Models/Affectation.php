<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;

class Affectation extends Model {
    protected $fillable = [
        'materiel_id','salle_id','user_id','beneficiaire_id','quantite',
        'date_affectation','date_retour_prevue','date_retour_effective','statut','motif','observations'
    ];
    protected $casts = [
        'date_affectation' => 'date',
        'date_retour_prevue' => 'date',
        'date_retour_effective' => 'date',
    ];

    public function materiel() { return $this->belongsTo(Materiel::class); }
    public function salle() { return $this->belongsTo(Salle::class); }
    public function user() { return $this->belongsTo(User::class); }
    public function beneficiaire() { return $this->belongsTo(User::class, 'beneficiaire_id'); }

    public function isEnRetard(): bool {
        return $this->statut === 'en_cours' && $this->date_retour_prevue && $this->date_retour_prevue->isPast();
    }
}
