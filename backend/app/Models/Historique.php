<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;

class Historique extends Model {
    protected $fillable = ['user_id','action','entite_type','entite_id','entite_nom','anciennes_valeurs','nouvelles_valeurs','ip_address','description'];
    protected $casts = ['anciennes_valeurs' => 'array', 'nouvelles_valeurs' => 'array'];

    public function user() { return $this->belongsTo(User::class); }

    public static function log(string $action, $entite, string $description = '', array $old = [], array $new = []): void {
        static::create([
            'user_id' => auth()->id(),
            'action' => $action,
            'entite_type' => get_class($entite),
            'entite_id' => $entite->id,
            'entite_nom' => $entite->nom ?? $entite->name ?? $entite->reference ?? 'N/A',
            'anciennes_valeurs' => $old,
            'nouvelles_valeurs' => $new,
            'ip_address' => request()->ip(),
            'description' => $description,
        ]);
    }
}
