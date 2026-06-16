{{-- backend/resources/views/exports/materiels-pdf.blade.php --}}
{{-- Used by MaterielController::exportPdf() via barryvdh/laravel-dompdf --}}
{{-- Install: composer require barryvdh/laravel-dompdf --}}
<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <title>Liste des matériels</title>
  <style>
    /* ── Base reset ── */
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: DejaVu Sans, Arial, sans-serif; font-size: 10px; color: #1a1f36; }

    /* ── Page header ── */
    .header { background: #0d6efd; color: #fff; padding: 16px 20px; margin-bottom: 20px; border-radius: 6px; }
    .header h1 { font-size: 18px; font-weight: bold; }
    .header p  { font-size: 10px; opacity: .8; margin-top: 4px; }

    /* ── Table ── */
    table { width: 100%; border-collapse: collapse; margin-bottom: 16px; }
    thead th {
      background: #1a1f36; color: #fff;
      padding: 7px 8px; text-align: left;
      font-size: 9px; font-weight: bold; text-transform: uppercase; letter-spacing: .5px;
    }
    tbody tr:nth-child(even) { background: #f8fafc; }
    tbody td { padding: 6px 8px; border-bottom: 1px solid #e9ecef; vertical-align: top; }

    /* ── Status pills ── */
    .badge { display: inline-block; padding: 2px 7px; border-radius: 10px; font-size: 9px; font-weight: bold; }
    .badge-disponible   { background: #dcfce7; color: #166534; }
    .badge-affecte      { background: #dbeafe; color: #1d4ed8; }
    .badge-en_reparation{ background: #fef9c3; color: #854d0e; }
    .badge-retire       { background: #fee2e2; color: #991b1b; }
    .badge-neuf         { background: #f3e8ff; color: #6b21a8; }
    .badge-bon          { background: #dcfce7; color: #166534; }
    .badge-moyen        { background: #fef9c3; color: #854d0e; }
    .badge-mauvais      { background: #ffedd5; color: #9a3412; }
    .badge-hors_service { background: #fee2e2; color: #991b1b; }

    /* ── Footer ── */
    .footer { text-align: center; color: #6c757d; font-size: 9px; margin-top: 10px; border-top: 1px solid #e9ecef; padding-top: 8px; }
  </style>
</head>
<body>

  <div class="header">
    <h1>📋 Liste des matériels</h1>
    <p>Exporté le {{ now()->format('d/m/Y à H:i') }} — Total : {{ $materiels->count() }} matériel(s)</p>
  </div>

  <table>
    <thead>
      <tr>
        <th>#</th>
        <th>Nom</th>
        <th>Référence</th>
        <th>Catégorie</th>
        <th>Salle</th>
        <th>État</th>
        <th>Statut</th>
        <th>Qté</th>
        <th>Dispo</th>
        <th>Prix (MAD)</th>
        <th>Date achat</th>
        <th>Garantie</th>
      </tr>
    </thead>
    <tbody>
      @forelse ($materiels as $m)
        <tr>
          <td>{{ $m->id }}</td>
          <td><strong>{{ $m->nom }}</strong></td>
          <td><code>{{ $m->reference }}</code></td>
          <td>{{ $m->categorie?->nom ?? '—' }}</td>
          <td>{{ $m->salle?->nom ?? '—' }}</td>
          <td><span class="badge badge-{{ $m->etat }}">{{ $m->etat }}</span></td>
          <td><span class="badge badge-{{ $m->statut }}">{{ $m->statut }}</span></td>
          <td>{{ $m->quantite }}</td>
          <td>{{ $m->quantite_disponible }}</td>
          <td>{{ $m->prix_achat ? number_format($m->prix_achat, 2) : '—' }}</td>
          <td>{{ $m->date_achat?->format('d/m/Y') ?? '—' }}</td>
          <td>
            @if($m->date_garantie)
              @if($m->date_garantie->isPast())
                <span style="color:#dc3545;">{{ $m->date_garantie->format('d/m/Y') }} ⚠️</span>
              @else
                {{ $m->date_garantie->format('d/m/Y') }}
              @endif
            @else
              —
            @endif
          </td>
        </tr>
      @empty
        <tr><td colspan="12" style="text-align:center; padding:20px; color:#6c757d;">Aucun matériel trouvé.</td></tr>
      @endforelse
    </tbody>
  </table>

  <div class="footer">
    GestMat Pro — Document généré automatiquement — {{ now()->format('d/m/Y H:i:s') }}
  </div>

</body>
</html>
