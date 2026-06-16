// ─── frontend/src/pages/HistoriquePage.js ────────────────────────────────────
import React, { useState, useEffect, useCallback } from 'react';
import { toast } from 'react-toastify';
import { historiqueService, userService } from '../services/api';
import { Pagination, SearchBar, LoadingSpinner, EmptyState, PageHeader } from '../components/common';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

// Map each action type to a color + icon for the timeline feed
const ACTION_CONFIG = {
  creation:      { icon: 'bi-plus-circle-fill',       bg: '#dcfce7', color: '#166534', label: 'Création'      },
  modification:  { icon: 'bi-pencil-fill',             bg: '#dbeafe', color: '#1d4ed8', label: 'Modification'  },
  suppression:   { icon: 'bi-trash-fill',              bg: '#fee2e2', color: '#991b1b', label: 'Suppression'   },
  affectation:   { icon: 'bi-arrow-right-circle-fill', bg: '#f3e8ff', color: '#6b21a8', label: 'Affectation'   },
  retour:        { icon: 'bi-arrow-left-circle-fill',  bg: '#fef9c3', color: '#854d0e', label: 'Retour'        },
  connexion:     { icon: 'bi-person-check-fill',       bg: '#cffafe', color: '#155e75', label: 'Connexion'     },
  deconnexion:   { icon: 'bi-box-arrow-right',         bg: '#f1f5f9', color: '#475569', label: 'Déconnexion'   },
  statut:        { icon: 'bi-toggle-on',               bg: '#fef9c3', color: '#854d0e', label: 'Statut'        },
};

const getActionConfig = (action) => ACTION_CONFIG[action] || { icon: 'bi-circle-fill', bg: '#f1f5f9', color: '#475569', label: action };

// ── Read-only detail drawer (shows changed fields) ───────────────────────────
function HistoriqueDetail({ item, onClose }) {
  const cfg = getActionConfig(item.action);
  const hasChanges = item.anciennes_valeurs || item.nouvelles_valeurs;

  const renderChanges = (old, next) => {
    // Build a unified set of changed keys
    const allKeys = [...new Set([...Object.keys(old || {}), ...Object.keys(next || {})])];
    const changed = allKeys.filter(k => JSON.stringify(old?.[k]) !== JSON.stringify(next?.[k]));
    if (changed.length === 0) return <p className="text-muted fs-13">Aucun changement détecté.</p>;

    return (
      <table className="table table-sm table-bordered fs-13">
        <thead className="table-light">
          <tr><th>Champ</th><th>Avant</th><th>Après</th></tr>
        </thead>
        <tbody>
          {changed.map(k => (
            <tr key={k}>
              <td className="fw-600 text-muted" style={{ width: 140 }}>{k}</td>
              <td className="text-danger">{old?.[k] !== undefined ? String(old[k]) : <em className="text-muted">—</em>}</td>
              <td className="text-success">{next?.[k] !== undefined ? String(next[k]) : <em className="text-muted">—</em>}</td>
            </tr>
          ))}
        </tbody>
      </table>
    );
  };

  return (
    <div className="modal show d-block" style={{ background: 'rgba(0,0,0,0.5)', zIndex: 1055 }}>
      <div className="modal-dialog modal-lg modal-dialog-centered">
        <div className="modal-content">
          <div className="modal-header" style={{ background: cfg.bg }}>
            <h5 className="modal-title" style={{ color: cfg.color }}>
              <i className={`bi ${cfg.icon} me-2`} />{cfg.label} — {item.entite_nom}
            </h5>
            <button className="btn-close" onClick={onClose} />
          </div>
          <div className="modal-body">
            {/* Meta info */}
            <div className="row g-2 mb-4">
              {[
                { label: 'Action', value: cfg.label },
                { label: 'Entité', value: item.entite_nom },
                { label: 'Utilisateur', value: item.user?.name || 'Système' },
                { label: 'Rôle', value: item.user?.role || '—' },
                { label: 'Date', value: format(new Date(item.created_at), 'dd/MM/yyyy HH:mm:ss', { locale: fr }) },
                { label: 'IP', value: item.ip_address || '—' },
              ].map(({ label, value }) => (
                <div key={label} className="col-md-4">
                  <div className="p-2 rounded-2 border">
                    <div className="fs-12 text-muted">{label}</div>
                    <div className="fw-600 fs-13">{value}</div>
                  </div>
                </div>
              ))}
            </div>

            {/* Description */}
            {item.description && (
              <div className="alert alert-light border fs-13 mb-3">
                <i className="bi bi-info-circle me-2 text-primary" />{item.description}
              </div>
            )}

            {/* Diff of changed values */}
            {hasChanges && (
              <>
                <h6 className="fw-700 border-bottom pb-2">Modifications</h6>
                {renderChanges(item.anciennes_valeurs, item.nouvelles_valeurs)}
              </>
            )}
          </div>
          <div className="modal-footer">
            <button className="btn btn-light" onClick={onClose}>Fermer</button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Main page ─────────────────────────────────────────────────────────────────
export default function HistoriquePage() {
  const [items, setItems] = useState([]);
  const [meta, setMeta] = useState(null);
  const [loading, setLoading] = useState(true);
  const [users, setUsers] = useState([]);
  const [detailItem, setDetailItem] = useState(null);

  const [filters, setFilters] = useState({
    search: '', action: '', user_id: '',
    date_debut: '', date_fin: '',
    page: 1, per_page: 20,
  });

  const fetchItems = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await historiqueService.getAll(filters);
      setItems(data.data); setMeta(data);
    } catch { toast.error('Erreur chargement'); }
    finally { setLoading(false); }
  }, [filters]);

  useEffect(() => { fetchItems(); }, [fetchItems]);

  // Load users list for the filter dropdown
  useEffect(() => {
    userService.getAll({ per_page: 100 }).then(r => setUsers(r.data.data)).catch(() => {});
  }, []);

  const setF = (k, v) => setFilters(p => ({ ...p, [k]: v, page: 1 }));

  return (
    <>
      <PageHeader title="Journal d'activité" subtitle={meta ? `${meta.total} entrée(s)` : ''} />

      {/* ── Filter bar ── */}
      <div className="card mb-3 p-3">
        <div className="row g-2 align-items-end">
          <div className="col-md-3">
            <SearchBar value={filters.search} onChange={v => setF('search', v)} placeholder="Entité, description..." />
          </div>
          <div className="col-md-2">
            {/* Filter by action type */}
            <select className="form-select form-select-sm" value={filters.action} onChange={e => setF('action', e.target.value)}>
              <option value="">Toutes les actions</option>
              {Object.entries(ACTION_CONFIG).map(([k, v]) => (
                <option key={k} value={k}>{v.label}</option>
              ))}
            </select>
          </div>
          <div className="col-md-2">
            {/* Filter by user */}
            <select className="form-select form-select-sm" value={filters.user_id} onChange={e => setF('user_id', e.target.value)}>
              <option value="">Tous les utilisateurs</option>
              {users.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
            </select>
          </div>
          <div className="col-md-2">
            <input type="date" className="form-control form-control-sm" value={filters.date_debut} onChange={e => setF('date_debut', e.target.value)} />
          </div>
          <div className="col-md-2">
            <input type="date" className="form-control form-control-sm" value={filters.date_fin} onChange={e => setF('date_fin', e.target.value)} />
          </div>
          <div className="col-md-1">
            <button className="btn btn-outline-secondary btn-sm w-100" onClick={() => setFilters({ search: '', action: '', user_id: '', date_debut: '', date_fin: '', page: 1, per_page: 20 })}>
              <i className="bi bi-x-lg" />
            </button>
          </div>
        </div>
      </div>

      {/* ── Timeline table ── */}
      <div className="card">
        <div className="table-responsive">
          {loading ? <LoadingSpinner /> : (
            <table className="table-modern w-100">
              <thead>
                <tr>
                  <th style={{ width: 40 }}></th>
                  <th>Action</th>
                  <th>Entité</th>
                  <th>Description</th>
                  <th>Utilisateur</th>
                  <th>IP</th>
                  <th>Date</th>
                  <th style={{ width: 80 }}></th>
                </tr>
              </thead>
              <tbody>
                {items.length === 0
                  ? <tr><td colSpan={8}><EmptyState icon="bi-clock-history" text="Aucune activité enregistrée" /></td></tr>
                  : items.map(item => {
                      const cfg = getActionConfig(item.action);
                      return (
                        <tr key={item.id}>
                          {/* Action color dot */}
                          <td>
                            <div style={{ width: 32, height: 32, borderRadius: '50%', background: cfg.bg, color: cfg.color, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14 }}>
                              <i className={`bi ${cfg.icon}`} />
                            </div>
                          </td>
                          <td>
                            <span className="badge" style={{ background: cfg.bg, color: cfg.color, fontWeight: 600, fontSize: 11 }}>
                              {cfg.label}
                            </span>
                          </td>
                          <td className="fw-600 fs-13">{item.entite_nom}</td>
                          <td className="fs-13 text-muted" style={{ maxWidth: 280 }}>
                            <span className="text-truncate-2">{item.description || '—'}</span>
                          </td>
                          <td className="fs-13">
                            {item.user
                              ? <><span className="fw-600">{item.user.name}</span> <span className="badge bg-light text-muted border ms-1">{item.user.role}</span></>
                              : <span className="text-muted">Système</span>
                            }
                          </td>
                          <td className="fs-12 text-muted">{item.ip_address || '—'}</td>
                          <td className="fs-12 text-muted" style={{ whiteSpace: 'nowrap' }}>
                            {format(new Date(item.created_at), 'dd/MM/yy HH:mm', { locale: fr })}
                          </td>
                          <td>
                            {/* Only show detail if there are changed values to display */}
                            {(item.anciennes_valeurs || item.nouvelles_valeurs || item.description) && (
                              <button className="btn btn-sm btn-outline-secondary" onClick={() => setDetailItem(item)} title="Voir le détail">
                                <i className="bi bi-eye" />
                              </button>
                            )}
                          </td>
                        </tr>
                      );
                    })
                }
              </tbody>
            </table>
          )}
        </div>
        <div className="p-3">
          <Pagination meta={meta} onPageChange={p => setFilters(f => ({ ...f, page: p }))} />
        </div>
      </div>

      {/* ── Detail modal ── */}
      {detailItem && <HistoriqueDetail item={detailItem} onClose={() => setDetailItem(null)} />}
    </>
  );
}
