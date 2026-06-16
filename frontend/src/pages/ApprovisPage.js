// ─── frontend/src/pages/ApprovisPage.js ──────────────────────────────────────
import React, { useState, useEffect, useCallback } from 'react';
import { toast } from 'react-toastify';
import { approvisionnementService, fournisseurService, materielService } from '../services/api';
import { Pagination, SearchBar, StatusBadge, ConfirmModal, LoadingSpinner, EmptyState, PageHeader } from '../components/common';
import { useAuth } from '../context/AuthContext';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

const fmt = (d) => d ? format(new Date(d), 'dd/MM/yyyy', { locale: fr }) : '—';

// ── Sub-component: Form for creating/editing an approvisionnement ─────────────
function ApprovisModal({ item, onClose, onSaved }) {
  const [fournisseurs, setFournisseurs] = useState([]);
  const [materiels, setMateriels] = useState([]);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  // Main form fields
  const [form, setFormState] = useState({
    fournisseur_id: item?.fournisseur_id || '',
    date_commande: item?.date_commande || new Date().toISOString().slice(0, 10),
    date_livraison: item?.date_livraison || '',
    statut: item?.statut || 'en_attente',
    notes: item?.notes || '',
  });

  // Line items for the order
  const [items, setItems] = useState(
    item?.items?.length
      ? item.items.map(i => ({ designation: i.designation, quantite: i.quantite, prix_unitaire: i.prix_unitaire, materiel_id: i.materiel_id || '' }))
      : [{ designation: '', quantite: 1, prix_unitaire: 0, materiel_id: '' }]
  );

  useEffect(() => {
    // Load reference data for dropdowns
    Promise.all([
      fournisseurService.getAll({ per_page: 100, statut: 'actif' }),
      materielService.getAll({ per_page: 100 }),
    ]).then(([f, m]) => {
      setFournisseurs(f.data.data);
      setMateriels(m.data.data);
    });
  }, []);

  const setField = (k, v) => { setFormState(p => ({ ...p, [k]: v })); setErrors(p => ({ ...p, [k]: null })); };

  // Add a new empty line item
  const addItem = () => setItems(p => [...p, { designation: '', quantite: 1, prix_unitaire: 0, materiel_id: '' }]);

  // Remove a line item by index
  const removeItem = (idx) => setItems(p => p.filter((_, i) => i !== idx));

  // Update a specific field on a specific line item
  const setItemField = (idx, key, val) => {
    setItems(p => p.map((it, i) => {
      if (i !== idx) return it;
      const updated = { ...it, [key]: val };
      // Auto-fill designation from selected materiel
      if (key === 'materiel_id' && val) {
        const mat = materiels.find(m => m.id === parseInt(val));
        if (mat) updated.designation = mat.nom;
      }
      return updated;
    }));
  };

  // Compute order total
  const total = items.reduce((sum, it) => sum + (parseFloat(it.quantite) || 0) * (parseFloat(it.prix_unitaire) || 0), 0);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (items.some(it => !it.designation)) { toast.error('Renseignez la désignation de chaque article'); return; }
    setLoading(true); setErrors({});
    try {
      const payload = { ...form, items };
      if (item) await approvisionnementService.update(item.id, payload);
      else await approvisionnementService.create(payload);
      toast.success(item ? 'Approvisionnement mis à jour' : 'Approvisionnement créé');
      onSaved();
    } catch (err) {
      if (err.response?.status === 422) setErrors(err.response.data.errors || {});
      else toast.error(err.response?.data?.message || 'Erreur serveur');
    } finally { setLoading(false); }
  };

  const err = (k) => errors[k] ? <div className="text-danger fs-12 mt-1">{errors[k][0]}</div> : null;

  return (
    <div className="modal show d-block" style={{ background: 'rgba(0,0,0,0.5)', zIndex: 1055 }}>
      <div className="modal-dialog modal-xl modal-dialog-scrollable modal-dialog-centered">
        <div className="modal-content">
          <div className="modal-header">
            <h5 className="modal-title">
              <i className={`bi ${item ? 'bi-pencil' : 'bi-box-seam'} me-2 text-primary`} />
              {item ? 'Modifier l\'approvisionnement' : 'Nouvel approvisionnement'}
            </h5>
            <button className="btn-close" onClick={onClose} />
          </div>

          <form onSubmit={handleSubmit}>
            <div className="modal-body" style={{ maxHeight: '75vh', overflowY: 'auto' }}>

              {/* ── Section: General info ── */}
              <h6 className="fw-700 text-primary border-bottom pb-2 mb-3">Informations générales</h6>
              <div className="row g-3 mb-4">
                <div className="col-md-4">
                  <label className="form-label">Fournisseur *</label>
                  <select className={`form-select ${errors.fournisseur_id ? 'is-invalid' : ''}`} value={form.fournisseur_id} onChange={e => setField('fournisseur_id', e.target.value)} required>
                    <option value="">Sélectionner...</option>
                    {fournisseurs.map(f => <option key={f.id} value={f.id}>{f.nom}</option>)}
                  </select>
                  {err('fournisseur_id')}
                </div>
                <div className="col-md-3">
                  <label className="form-label">Date commande *</label>
                  <input type="date" className="form-control" value={form.date_commande} onChange={e => setField('date_commande', e.target.value)} required />
                </div>
                <div className="col-md-3">
                  <label className="form-label">Date livraison</label>
                  <input type="date" className="form-control" value={form.date_livraison} onChange={e => setField('date_livraison', e.target.value)} />
                </div>
                <div className="col-md-2">
                  <label className="form-label">Statut *</label>
                  <select className="form-select" value={form.statut} onChange={e => setField('statut', e.target.value)} required>
                    <option value="en_attente">En attente</option>
                    <option value="livre">Livré</option>
                    <option value="partiel">Partiel</option>
                    <option value="annule">Annulé</option>
                  </select>
                </div>
                <div className="col-12">
                  <label className="form-label">Notes</label>
                  <textarea className="form-control" rows={2} value={form.notes} onChange={e => setField('notes', e.target.value)} placeholder="Remarques sur la commande..." />
                </div>
              </div>

              {/* ── Section: Line items ── */}
              <div className="d-flex align-items-center justify-content-between mb-3">
                <h6 className="fw-700 text-primary mb-0">Articles commandés</h6>
                <button type="button" className="btn btn-sm btn-outline-primary" onClick={addItem}>
                  <i className="bi bi-plus-lg me-1" />Ajouter un article
                </button>
              </div>

              <div className="table-responsive">
                <table className="table table-sm table-bordered align-middle">
                  <thead className="table-light">
                    <tr>
                      <th style={{ minWidth: 80 }}>Matériel lié</th>
                      <th style={{ minWidth: 200 }}>Désignation *</th>
                      <th style={{ width: 90 }}>Qté *</th>
                      <th style={{ width: 130 }}>Prix unit. (MAD)</th>
                      <th style={{ width: 130 }}>Total</th>
                      <th style={{ width: 50 }}></th>
                    </tr>
                  </thead>
                  <tbody>
                    {items.map((it, idx) => (
                      <tr key={idx}>
                        <td>
                          {/* Optional: link line item to existing materiel */}
                          <select className="form-select form-select-sm" value={it.materiel_id} onChange={e => setItemField(idx, 'materiel_id', e.target.value)}>
                            <option value="">—</option>
                            {materiels.map(m => <option key={m.id} value={m.id}>{m.nom}</option>)}
                          </select>
                        </td>
                        <td>
                          <input className="form-control form-control-sm" value={it.designation} onChange={e => setItemField(idx, 'designation', e.target.value)} placeholder="Description de l'article" required />
                        </td>
                        <td>
                          <input type="number" min="1" className="form-control form-control-sm" value={it.quantite} onChange={e => setItemField(idx, 'quantite', e.target.value)} required />
                        </td>
                        <td>
                          <input type="number" min="0" step="0.01" className="form-control form-control-sm" value={it.prix_unitaire} onChange={e => setItemField(idx, 'prix_unitaire', e.target.value)} />
                        </td>
                        <td className="fw-600 text-end">
                          {((parseFloat(it.quantite) || 0) * (parseFloat(it.prix_unitaire) || 0)).toLocaleString('fr-MA', { minimumFractionDigits: 2 })}
                        </td>
                        <td className="text-center">
                          {items.length > 1 && (
                            <button type="button" className="btn btn-sm btn-outline-danger" onClick={() => removeItem(idx)}>
                              <i className="bi bi-x" />
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr className="table-primary">
                      <td colSpan={4} className="text-end fw-700">Total commande :</td>
                      <td className="fw-700 text-end">{total.toLocaleString('fr-MA', { minimumFractionDigits: 2 })} MAD</td>
                      <td />
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>

            <div className="modal-footer">
              <button type="button" className="btn btn-light" onClick={onClose}>Annuler</button>
              <button type="submit" className="btn btn-primary" disabled={loading}>
                {loading ? <span className="spinner-border spinner-border-sm me-2" /> : <i className="bi bi-check2 me-2" />}
                {item ? 'Mettre à jour' : 'Enregistrer'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

// ── Sub-component: Read-only detail view modal ────────────────────────────────
function ApprovisDetailModal({ item, onClose }) {
  const total = item.items?.reduce((s, i) => s + parseFloat(i.total || 0), 0) || 0;
  return (
    <div className="modal show d-block" style={{ background: 'rgba(0,0,0,0.5)', zIndex: 1055 }}>
      <div className="modal-dialog modal-lg modal-dialog-centered">
        <div className="modal-content">
          <div className="modal-header">
            <h5 className="modal-title"><i className="bi bi-box-seam me-2 text-primary" />Détail — {item.reference}</h5>
            <button className="btn-close" onClick={onClose} />
          </div>
          <div className="modal-body">
            {/* Header info cards */}
            <div className="row g-3 mb-4">
              {[
                { label: 'Fournisseur', value: item.fournisseur?.nom },
                { label: 'Date commande', value: fmt(item.date_commande) },
                { label: 'Date livraison', value: fmt(item.date_livraison) },
                { label: 'Statut', value: <StatusBadge status={item.statut} /> },
                { label: 'Créé par', value: item.user?.name },
                { label: 'Montant total', value: <strong>{parseFloat(item.montant_total).toLocaleString('fr-MA')} MAD</strong> },
              ].map(({ label, value }) => (
                <div key={label} className="col-md-4">
                  <div className="p-3 rounded-3 border">
                    <div className="fs-12 text-muted mb-1">{label}</div>
                    <div className="fw-600 fs-13">{value || '—'}</div>
                  </div>
                </div>
              ))}
            </div>

            {item.notes && (
              <div className="alert alert-info border-0 fs-13 mb-3">
                <i className="bi bi-sticky me-2" />{item.notes}
              </div>
            )}

            {/* Line items table */}
            <h6 className="fw-700 border-bottom pb-2">Articles</h6>
            <table className="table table-sm table-bordered">
              <thead className="table-light">
                <tr><th>Désignation</th><th>Matériel</th><th>Qté</th><th>Prix unit.</th><th>Total</th></tr>
              </thead>
              <tbody>
                {item.items?.map((it, i) => (
                  <tr key={i}>
                    <td className="fs-13">{it.designation}</td>
                    <td className="fs-13">{it.materiel?.nom || '—'}</td>
                    <td>{it.quantite}</td>
                    <td>{parseFloat(it.prix_unitaire).toLocaleString('fr-MA')} MAD</td>
                    <td className="fw-600">{parseFloat(it.total).toLocaleString('fr-MA')} MAD</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="table-primary">
                  <td colSpan={4} className="text-end fw-700">Total :</td>
                  <td className="fw-700">{total.toLocaleString('fr-MA')} MAD</td>
                </tr>
              </tfoot>
            </table>
          </div>
          <div className="modal-footer">
            <button className="btn btn-light" onClick={onClose}>Fermer</button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Main page component ───────────────────────────────────────────────────────
export default function ApprovisPage() {
  const { canManage } = useAuth();
  const [items, setItems] = useState([]);
  const [meta, setMeta] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ search: '', statut: '', page: 1, per_page: 15 });

  // Modal state
  const [showCreate, setShowCreate] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [detailItem, setDetailItem] = useState(null);
  const [deleteItem, setDeleteItem] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const fetchItems = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await approvisionnementService.getAll(filters);
      setItems(data.data); setMeta(data);
    } catch { toast.error('Erreur chargement'); }
    finally { setLoading(false); }
  }, [filters]);

  useEffect(() => { fetchItems(); }, [fetchItems]);

  // Load full detail (with items) for view/edit modal
  const openDetail = async (id) => {
    try {
      const { data } = await approvisionnementService.getOne(id);
      setDetailItem(data);
    } catch { toast.error('Impossible de charger le détail'); }
  };

  const openEdit = async (id) => {
    try {
      const { data } = await approvisionnementService.getOne(id);
      setEditItem(data);
    } catch { toast.error('Impossible de charger'); }
  };

  const handleDelete = async () => {
    setDeleteLoading(true);
    try {
      await approvisionnementService.delete(deleteItem.id);
      toast.success('Approvisionnement supprimé');
      setDeleteItem(null); fetchItems();
    } catch (err) { toast.error(err.response?.data?.message || 'Erreur'); }
    finally { setDeleteLoading(false); }
  };

  // Status badge color helpers
  const STATUT_CLASS = { en_attente: 'warning', livre: 'success', partiel: 'info', annule: 'danger' };

  return (
    <>
      <PageHeader
        title="Approvisionnements"
        subtitle={meta ? `${meta.total} commande(s)` : ''}
        actions={canManage() && (
          <button className="btn btn-primary btn-sm" onClick={() => setShowCreate(true)}>
            <i className="bi bi-plus-lg me-1" />Nouvelle commande
          </button>
        )}
      />

      {/* ── Filters bar ── */}
      <div className="card mb-3 p-3">
        <div className="row g-2">
          <div className="col-md-4">
            <SearchBar value={filters.search} onChange={v => setFilters(f => ({ ...f, search: v, page: 1 }))} placeholder="Référence, fournisseur..." />
          </div>
          <div className="col-md-3">
            <select className="form-select form-select-sm" value={filters.statut} onChange={e => setFilters(f => ({ ...f, statut: e.target.value, page: 1 }))}>
              <option value="">Tous les statuts</option>
              <option value="en_attente">En attente</option>
              <option value="livre">Livré</option>
              <option value="partiel">Partiel</option>
              <option value="annule">Annulé</option>
            </select>
          </div>
          <div className="col-md-2">
            <input type="date" className="form-control form-control-sm" onChange={e => setFilters(f => ({ ...f, date_debut: e.target.value, page: 1 }))} />
          </div>
          <div className="col-md-2">
            <input type="date" className="form-control form-control-sm" onChange={e => setFilters(f => ({ ...f, date_fin: e.target.value, page: 1 }))} />
          </div>
          <div className="col-md-1">
            <button className="btn btn-outline-secondary btn-sm w-100" onClick={() => setFilters({ search: '', statut: '', page: 1, per_page: 15 })}>
              <i className="bi bi-x-lg" />
            </button>
          </div>
        </div>
      </div>

      {/* ── Data table ── */}
      <div className="card">
        <div className="table-responsive">
          {loading ? <LoadingSpinner /> : (
            <table className="table-modern w-100">
              <thead>
                <tr>
                  <th>Référence</th>
                  <th>Fournisseur</th>
                  <th>Date commande</th>
                  <th>Date livraison</th>
                  <th>Articles</th>
                  <th>Montant</th>
                  <th>Statut</th>
                  <th>Créé par</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {items.length === 0
                  ? <tr><td colSpan={9}><EmptyState icon="bi-box-seam" text="Aucun approvisionnement" action={canManage() && <button className="btn btn-primary btn-sm mt-2" onClick={() => setShowCreate(true)}>Créer une commande</button>} /></td></tr>
                  : items.map(ap => (
                    <tr key={ap.id}>
                      <td><code className="fs-12">{ap.reference}</code></td>
                      <td className="fw-600 fs-13">{ap.fournisseur?.nom || '—'}</td>
                      <td className="fs-13">{fmt(ap.date_commande)}</td>
                      <td className="fs-13">{fmt(ap.date_livraison)}</td>
                      <td>
                        <span className="badge bg-secondary bg-opacity-10 text-secondary">{ap.items_count ?? '—'} article(s)</span>
                      </td>
                      <td className="fw-600 fs-13">
                        {parseFloat(ap.montant_total || 0).toLocaleString('fr-MA')} <span className="text-muted fw-400">MAD</span>
                      </td>
                      <td><StatusBadge status={ap.statut} /></td>
                      <td className="fs-12 text-muted">{ap.user?.name}</td>
                      <td>
                        <div className="d-flex gap-1">
                          {/* View detail */}
                          <button className="btn btn-sm btn-outline-info" onClick={() => openDetail(ap.id)} title="Voir le détail">
                            <i className="bi bi-eye" />
                          </button>
                          {/* Edit — only if not delivered */}
                          {canManage() && ap.statut !== 'livre' && (
                            <button className="btn btn-sm btn-outline-primary" onClick={() => openEdit(ap.id)} title="Modifier">
                              <i className="bi bi-pencil" />
                            </button>
                          )}
                          {/* Delete — only if not delivered */}
                          {canManage() && ap.statut !== 'livre' && (
                            <button className="btn btn-sm btn-outline-danger" onClick={() => setDeleteItem(ap)} title="Supprimer">
                              <i className="bi bi-trash" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                }
              </tbody>
            </table>
          )}
        </div>
        <div className="p-3">
          <Pagination meta={meta} onPageChange={p => setFilters(f => ({ ...f, page: p }))} />
        </div>
      </div>

      {/* ── Modals ── */}
      {showCreate && <ApprovisModal onClose={() => setShowCreate(false)} onSaved={() => { setShowCreate(false); fetchItems(); }} />}
      {editItem && <ApprovisModal item={editItem} onClose={() => setEditItem(null)} onSaved={() => { setEditItem(null); fetchItems(); }} />}
      {detailItem && <ApprovisDetailModal item={detailItem} onClose={() => setDetailItem(null)} />}

      <ConfirmModal
        show={!!deleteItem}
        title="Supprimer la commande"
        message={<>Supprimer la commande <strong>{deleteItem?.reference}</strong> ? Cette action est irréversible.</>}
        onConfirm={handleDelete}
        onCancel={() => setDeleteItem(null)}
        loading={deleteLoading}
      />
    </>
  );
}
