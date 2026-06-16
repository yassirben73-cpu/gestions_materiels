<?php
// ─── backend/app/Models/ApprovisionnementMateriel.php ────────────────────────
// Pivot/detail model for line items on an approvisionnement order.
// No timestamps — this table is managed entirely through the parent order.

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ApprovisionnementMateriel extends Model
{
    // No created_at / updated_at columns on this table
    public $timestamps = false;

    protected $table = 'approvisionnement_materiels';

    protected $fillable = [
        'approvisionnement_id',
        'materiel_id',        // Optional link to an existing materiel record
        'designation',        // Free-text description of the ordered item
        'quantite',
        'prix_unitaire',
        'total',              // Computed: quantite * prix_unitaire (stored for reporting)
    ];

    protected $casts = [
        'prix_unitaire' => 'decimal:2',
        'total'         => 'decimal:2',
    ];

    // ── Relationships ─────────────────────────────────────────────────────────

    /** The parent order this line belongs to */
    public function approvisionnement()
    {
        return $this->belongsTo(Approvisionnement::class);
    }

    /** The materiel record linked to this line (optional) */
    public function materiel()
    {
        return $this->belongsTo(Materiel::class);
    }
}
