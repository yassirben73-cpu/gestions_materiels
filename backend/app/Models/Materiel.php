<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Materiel extends Model {
    use SoftDeletes;
    protected $fillable = [
        'nom','reference','numero_serie','categorie_id','salle_id','fournisseur_id',
        'etat','statut','quantite','quantite_disponible','prix_achat',
        'date_achat','date_garantie','image','description','remarque'
    ];

    protected $appends = ['image_url'];

    protected $casts = [
        'date_achat' => 'date',
        'date_garantie' => 'date',
        'prix_achat' => 'decimal:2',
    ];

    public function categorie() { return $this->belongsTo(Categorie::class); }
    public function salle() { return $this->belongsTo(Salle::class); }
    public function fournisseur() { return $this->belongsTo(Fournisseur::class); }
    public function affectations() { return $this->hasMany(Affectation::class); }
    public function reservations() { return $this->hasMany(Reservation::class); }
    public function approvisionnementItems() { return $this->hasMany(ApprovisionnementMateriel::class); }

    public function getGarantieExpireeSoonAttribute(): bool {
        if (!$this->date_garantie) return false;
        return $this->date_garantie->diffInDays(now()) <= 30 && $this->date_garantie->isFuture();
    }

    public function scopeDisponible($q) { return $q->where('statut', 'disponible'); }
    public function scopeAffecte($q) { return $q->where('statut', 'affecte'); }
    public function scopeEnPanne($q) { return $q->whereIn('statut', ['en_reparation', 'retire']); }

    public function getImageUrlAttribute(): ?string
    {
        return $this->image ? asset('storage/' . $this->image) : null;
    }
}
