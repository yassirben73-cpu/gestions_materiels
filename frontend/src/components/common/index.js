import React from 'react';

// ─── Pagination ───────────────────────────────────────────────
export function Pagination({ meta, onPageChange }) {
  if (!meta || meta.last_page <= 1) return null;
  const { current_page, last_page, from, to, total } = meta;
  const pages = [];
  const start = Math.max(1, current_page - 2);
  const end = Math.min(last_page, current_page + 2);
  for (let p = start; p <= end; p++) pages.push(p);

  return (
    <div className="d-flex align-items-center justify-content-between flex-wrap gap-2 mt-3">
      <div className="text-muted fs-12">
        Affichage de <strong>{from}</strong> à <strong>{to}</strong> sur <strong>{total}</strong> résultats
      </div>
      <nav>
        <ul className="pagination mb-0">
          <li className={`page-item ${current_page === 1 ? 'disabled' : ''}`}>
            <button className="page-link" onClick={() => onPageChange(current_page - 1)}>
              <i className="bi bi-chevron-left" />
            </button>
          </li>
          {start > 1 && <><li className="page-item"><button className="page-link" onClick={() => onPageChange(1)}>1</button></li><li className="page-item disabled"><span className="page-link">…</span></li></>}
          {pages.map(p => (
            <li key={p} className={`page-item ${p === current_page ? 'active' : ''}`}>
              <button className="page-link" onClick={() => onPageChange(p)}>{p}</button>
            </li>
          ))}
          {end < last_page && <><li className="page-item disabled"><span className="page-link">…</span></li><li className="page-item"><button className="page-link" onClick={() => onPageChange(last_page)}>{last_page}</button></li></>}
          <li className={`page-item ${current_page === last_page ? 'disabled' : ''}`}>
            <button className="page-link" onClick={() => onPageChange(current_page + 1)}>
              <i className="bi bi-chevron-right" />
            </button>
          </li>
        </ul>
      </nav>
    </div>
  );
}

// ─── SearchBar ────────────────────────────────────────────────
export function SearchBar({ value, onChange, placeholder = 'Rechercher...' }) {
  return (
    <div className="search-box" style={{ minWidth: 220 }}>
      <i className="bi bi-search search-icon" />
      <input
        type="text"
        className="form-control"
        placeholder={placeholder}
        value={value}
        onChange={e => onChange(e.target.value)}
      />
    </div>
  );
}

// ─── StatusBadge ──────────────────────────────────────────────
const STATUS_LABELS = {
  disponible: 'Disponible', affecte: 'Affecté', en_reparation: 'En réparation', retire: 'Retiré',
  neuf: 'Neuf', bon: 'Bon état', moyen: 'Moyen', mauvais: 'Mauvais', hors_service: 'Hors service',
  en_cours: 'En cours', retourne: 'Retourné', en_retard: 'En retard',
  admin: 'Admin', technicien: 'Technicien', utilisateur: 'Utilisateur',
  active: 'Active', inactive: 'Inactive', en_travaux: 'En travaux',
  actif: 'Actif', inactif: 'Inactif',
  en_attente: 'En attente', livre: 'Livré', partiel: 'Partiel', annule: 'Annulé',
};

export function StatusBadge({ status }) {
  const label = STATUS_LABELS[status] || status;
  return <span className={`badge-status badge-${status}`}>{label}</span>;
}

// ─── ConfirmModal ─────────────────────────────────────────────
export function ConfirmModal({ show, onConfirm, onCancel, title = 'Confirmation', message = 'Êtes-vous sûr ?', variant = 'danger', loading }) {
  if (!show) return null;
  return (
    <div className="modal show d-block" style={{ background: 'rgba(0,0,0,0.5)' }}>
      <div className="modal-dialog modal-dialog-centered">
        <div className="modal-content">
          <div className="modal-header">
            <h5 className="modal-title"><i className={`bi bi-${variant === 'danger' ? 'exclamation-triangle' : 'question-circle'} me-2 text-${variant}`} />{title}</h5>
            <button className="btn-close" onClick={onCancel} />
          </div>
          <div className="modal-body">{message}</div>
          <div className="modal-footer">
            <button className="btn btn-light" onClick={onCancel}>Annuler</button>
            <button className={`btn btn-${variant}`} onClick={onConfirm} disabled={loading}>
              {loading ? <span className="spinner-border spinner-border-sm me-2" /> : null}
              Confirmer
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── LoadingSpinner ───────────────────────────────────────────
export function LoadingSpinner({ text = 'Chargement...' }) {
  return (
    <div className="d-flex flex-column align-items-center justify-content-center py-5 gap-3">
      <div className="spinner-border text-primary" />
      <div className="text-muted fs-13">{text}</div>
    </div>
  );
}

// ─── EmptyState ───────────────────────────────────────────────
export function EmptyState({ icon = 'bi-inbox', text = 'Aucune donnée', action }) {
  return (
    <div className="empty-state">
      <i className={`bi ${icon}`} />
      <p>{text}</p>
      {action}
    </div>
  );
}

// ─── PageHeader ───────────────────────────────────────────────
export function PageHeader({ title, subtitle, actions }) {
  return (
    <div className="d-flex align-items-center justify-content-between flex-wrap gap-3 mb-4">
      <div>
        <h4 className="mb-0 fw-700">{title}</h4>
        {subtitle && <div className="text-muted fs-13 mt-1">{subtitle}</div>}
      </div>
      {actions && <div className="d-flex gap-2 flex-wrap">{actions}</div>}
    </div>
  );
}
