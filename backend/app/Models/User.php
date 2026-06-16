<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

class User extends Authenticatable
{
    use HasApiTokens, HasFactory, Notifiable;

    const ROLE_ADMIN = 'admin';
    const ROLE_TECHNICIEN = 'technicien';
    const ROLE_UTILISATEUR = 'utilisateur';

    protected $fillable = [
        'name', 'email', 'password', 'role', 'telephone', 'avatar',
        'etablissement_id', 'actif', 'last_login_at',
    ];

    protected $hidden = ['password', 'remember_token'];

    protected $casts = [
        'email_verified_at' => 'datetime',
        'last_login_at' => 'datetime',
        'password' => 'hashed',
        'actif' => 'boolean',
    ];

    public function etablissement() { return $this->belongsTo(Etablissement::class); }
    public function affectations() { return $this->hasMany(Affectation::class); }
    public function affectationsRecues() { return $this->hasMany(Affectation::class, 'beneficiaire_id'); }
    public function reservations() { return $this->hasMany(Reservation::class); }
    public function approvisionnements() { return $this->hasMany(Approvisionnement::class); }
    public function notifications() { return $this->hasMany(Notification::class); }
    public function historiques() { return $this->hasMany(Historique::class); }

    public function isAdmin(): bool { return $this->role === self::ROLE_ADMIN; }
    public function isTechnicien(): bool { return $this->role === self::ROLE_TECHNICIEN; }
    public function isUtilisateur(): bool { return $this->role === self::ROLE_UTILISATEUR; }
    public function canManage(): bool { return in_array($this->role, [self::ROLE_ADMIN, self::ROLE_TECHNICIEN]); }
}
