<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;

class Notification extends Model {
    protected $fillable = ['user_id','titre','message','type','lien','lue','lue_at'];
    protected $casts = ['lue' => 'boolean', 'lue_at' => 'datetime'];

    public function user() { return $this->belongsTo(User::class); }

    public static function envoyer(int $userId, string $titre, string $message, string $type = 'info', string $lien = null): void {
        static::create(['user_id' => $userId, 'titre' => $titre, 'message' => $message, 'type' => $type, 'lien' => $lien]);
    }
}
