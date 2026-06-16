<?php
// ─── backend/app/Exports/MaterielsExport.php ─────────────────────────────────
// Laravel Excel export class.
// Install: composer require maatwebsite/excel
// Usage: Excel::download(new MaterielsExport(), 'materiels.xlsx')

namespace App\Exports;

use App\Models\Materiel;
use Maatwebsite\Excel\Concerns\FromCollection;
use Maatwebsite\Excel\Concerns\WithHeadings;
use Maatwebsite\Excel\Concerns\WithMapping;
use Maatwebsite\Excel\Concerns\WithStyles;
use Maatwebsite\Excel\Concerns\ShouldAutoSize;
use PhpOffice\PhpSpreadsheet\Worksheet\Worksheet;

class MaterielsExport implements FromCollection, WithHeadings, WithMapping, WithStyles, ShouldAutoSize
{
    // ── Data source ───────────────────────────────────────────────────────────
    public function collection()
    {
        return Materiel::with(['categorie', 'salle', 'fournisseur'])
            ->orderBy('nom')
            ->get();
    }

    // ── Column headers (row 1) ────────────────────────────────────────────────
    public function headings(): array
    {
        return [
            'ID', 'Nom', 'Référence', 'N° Série', 'Catégorie',
            'Salle', 'Fournisseur', 'État', 'Statut',
            'Quantité', 'Qté disponible', 'Prix achat (MAD)',
            'Date achat', 'Fin garantie', 'Description', 'Créé le',
        ];
    }

    // ── Map each row ──────────────────────────────────────────────────────────
    public function map($m): array
    {
        return [
            $m->id,
            $m->nom,
            $m->reference,
            $m->numero_serie ?? '',
            $m->categorie?->nom ?? '',
            $m->salle?->nom ?? '',
            $m->fournisseur?->nom ?? '',
            $m->etat,
            $m->statut,
            $m->quantite,
            $m->quantite_disponible,
            $m->prix_achat ?? '',
            $m->date_achat?->format('d/m/Y') ?? '',
            $m->date_garantie?->format('d/m/Y') ?? '',
            $m->description ?? '',
            $m->created_at->format('d/m/Y'),
        ];
    }

    // ── Style the header row bold ─────────────────────────────────────────────
    public function styles(Worksheet $sheet)
    {
        return [
            1 => ['font' => ['bold' => true, 'color' => ['argb' => 'FFFFFFFF']], 'fill' => ['fillType' => 'solid', 'startColor' => ['argb' => 'FF0D6EFD']]],
        ];
    }
}
