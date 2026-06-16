import React, { useState, useEffect, useCallback } from 'react';
import { toast } from 'react-toastify';
import { affectationService, materielService, salleService, userService } from '../services/api';
import { Pagination, SearchBar, StatusBadge, ConfirmModal, LoadingSpinner, EmptyState, PageHeader } from '../components/common';
import { useAuth } from '../context/AuthContext';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

const fmt = (d) => d ? format(new Date(d), 'dd/MM/yyyy', { locale: fr }) : '—';

function AffectationModal({ onClose, onSaved }) {
  const [form, setForm] = useState({
    materiel_id: '', salle_id: '', beneficiaire_id: '',
    quantite: 1, date_affectation: new Date().toISOString().slice(0, 10),
    date_retour_prevue: '', motif: '', observations: '',
  });
  const [materiels, setMateriels] = useState([]);
  const [salles, setSalles] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    Promise.all([
      materielService.getAll({ statut: 'disponible', per_page: 100 }),
      salleService.getAll({ per_page: 100 }),
      userService.getAll({ per_page: 100 }),
    ]).then(([m, s, u]) => {
      setMateriels(m.data.data);
      setSalles(s.data.data);
      setUsers(u.data.data);
    });
  }, []);

  const set = (k, v) => { setForm(p => ({ ...p, [k]: v })); setErrors(p => ({ ...p, [k]: null })); };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true); setErrors({});
    try {
      await affectationService.create(form);
      toast.success('Affectation créée avec succès');
      onSaved();
    } catch (err) {
      if (err.response?.status === 422) setErrors(err.response.data.errors || {});
      else toast.error(err.response?.data?.message || 'Erreur');
    } finally { setLoading(false); }
  };

  const err = (k) => errors[k] ? <div className="invalid-feedback d-block">{errors[k][0]}</div> : null;
  const selectedMat = materiels.find(m => m.id === parseInt(form.materiel_id));

  return (
    <div className="modal show d-block" style={{ background: 'rgba(0,0,0,0.5)', zIndex: 1055 }}>
      <div className="modal-dialog modal-lg modal-dialog-centered">
        <div className="modal-content">
          <div className="modal-header">
            <h5 className="modal-title"><i className="bi bi-arrow-left-right me-2 text-primary" />Nouvelle affectation</h5>
            <button className="btn-close" onClick={onClose} />
          </div>
          <form onSubmit={handleSubmit}>
            <div className="modal-body">
              <div className="row g-3">
                <div className="col-md-8">
                  <label className="form-label">Matériel *</label>
                  <select className={`form-select ${errors.materiel_id ? 'is-invalid' : ''}`} value={form.materiel_id} onChange={e => set('materiel_id', e.target.value)} required>
                    <option value="">Sélectionner un matériel...</option>
                    {materiels.map(m => <option key={m.id} value={m.id}>{m.nom} — {m.reference} (dispo: {m.quantite_disponible})</option>)}
                  </select>
                  {err('materiel_id')}
                </div>
                <div className="col-md-4">
                  <label className="form-label">Quantité *</label>
                  <input type="number" min="1" max={selectedMat?.quantite_disponible || 99} className={`form-control ${errors.quantite ? 'is-invalid' : ''}`} value={form.quantite} onChange={e => set('quantite', parseInt(e.target.value))} required />
                  {selectedMat && <div className="form-text text-success">Disponible: {selectedMat.quantite_disponible}</div>}
                  {err('quantite')}
                </div>
                <div className="col-md-6">
                  <label className="form-label">Salle d'affectation</label>
                  <select className="form-select" value={form.salle_id} onChange={e => set('salle_id', e.target.value)}>
                    <option value="">Aucune salle</option>
                    {salles.map(s => <option key={s.id} value={s.id}>{s.nom}</option>)}
                  </select>
                </div>
                <div className="col-md-6">
                  <label className="form-label">Bénéficiaire</label>
                  <select className="form-select" value={form.beneficiaire_id} onChange={e => set('beneficiaire_id', e.target.value)}>
                    <option value="">Aucun</option>
                    {users.map(u => <option key={u.id} value={u.id}>{u.name} ({u.role})</option>)}
                  </select>
                </div>
                <div className="col-md-6">
                  <label className="form-label">Date d'affectation *</label>
                  <input type="date" className={`form-control ${errors.date_affectation ? 'is-invalid' : ''}`} value={form.date_affectation} onChange={e => set('date_affectation', e.target.value)} required />
                  {err('date_affectation')}
                </div>
                <div className="col-md-6">
                  <label className="form-label">Date retour prévue</label>
                  <input type="date" className="form-control" value={form.date_retour_prevue} onChange={e => set('date_retour_prevue', e.target.value)} min={form.date_affectation} />
                </div>
                <div className="col-12">
                  <label className="form-label">Motif</label>
                  <input className="form-control" value={form.motif} onChange={e => set('motif', e.target.value)} placeholder="Raison de l'affectation..." />
                </div>
                <div className="col-12">
                  <label className="form-label">Observations</label>
                  <textarea className="form-control" rows={2} value={form.observations} onChange={e => set('observations', e.target.value)} />
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button type="button" className="btn btn-light" onClick={onClose}>Annuler</button>
              <button type="submit" className="btn btn-primary" disabled={loading}>
                {loading ? <span className="spinner-border spinner-border-sm me-2" /> : <i className="bi bi-check2 me-2" />}
                Créer l'affectation
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

function RetourModal({ affectation, onClose, onSaved }) {
  const [form, setForm] = useState({ date_retour_effective: new Date().toISOString().slice(0, 10), observations: '', etat_retour: '' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await affectationService.retour(affectation.id, form);
      toast.success('Retour enregistré avec succès');
      onSaved();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Erreur');
    } finally { setLoading(false); }
  };

  return (
    <div className="modal show d-block" style={{ background: 'rgba(0,0,0,0.5)', zIndex: 1055 }}>
      <div className="modal-dialog modal-dialog-centered">
        <div className="modal-content">
          <div className="modal-header">
            <h5 className="modal-title"><i className="bi bi-arrow-left-circle me-2 text-success" />Enregistrer le retour</h5>
            <button className="btn-close" onClick={onClose} />
          </div>
          <form onSubmit={handleSubmit}>
            <div className="modal-body">
              <div className="alert alert-info border-0 fs-13 mb-3">
                <i className="bi bi-info-circle me-2" />
                Matériel: <strong>{affectation.materiel?.nom}</strong> — Qté: {affectation.quantite}
              </div>
              <div className="mb-3">
                <label className="form-label">Date de retour effective *</label>
                <input type="date" className="form-control" value={form.date_retour_effective} onChange={e => setForm(p => ({ ...p, date_retour_effective: e.target.value }))} required />
              </div>
              <div className="mb-3">
                <label className="form-label">État de retour</label>
                <select className="form-select" value={form.etat_retour} onChange={e => setForm(p => ({ ...p, etat_retour: e.target.value }))}>
                  <option value="">Inchangé</option>
                  {['neuf', 'bon', 'moyen', 'mauvais', 'hors_service'].map(e => <option key={e} value={e}>{e.replace('_', ' ')}</option>)}
                </select>
              </div>
              <div className="mb-3">
                <label className="form-label">Observations</label>
                <textarea className="form-control" rows={3} value={form.observations} onChange={e => setForm(p => ({ ...p, observations: e.target.value }))} placeholder="État du matériel au retour..." />
              </div>
            </div>
            <div className="modal-footer">
              <button type="button" className="btn btn-light" onClick={onClose}>Annuler</button>
              <button type="submit" className="btn btn-success" disabled={loading}>
                {loading ? <span className="spinner-border spinner-border-sm me-2" /> : <i className="bi bi-check2 me-2" />}
                Confirmer le retour
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export default function AffectationsPage() {
  const { canManage } = useAuth();
  const [items, setItems] = useState([]);
  const [meta, setMeta] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ search: '', statut: '', page: 1, per_page: 15 });
  const [showCreate, setShowCreate] = useState(false);
  const [retourItem, setRetourItem] = useState(null);
  const [deleteItem, setDeleteItem] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const fetchItems = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await affectationService.getAll(filters);
      setItems(data.data); setMeta(data);
    } catch { toast.error('Erreur chargement'); }
    finally { setLoading(false); }
  }, [filters]);

  useEffect(() => { fetchItems(); }, [fetchItems]);

  const handleDelete = async () => {
    setDeleteLoading(true);
    try {
      await affectationService.delete(deleteItem.id);
      toast.success('Affectation supprimée');
      setDeleteItem(null); fetchItems();
    } catch (err) { toast.error(err.response?.data?.message || 'Erreur'); }
    finally { setDeleteLoading(false); }
  };

  const isRetard = (aff) => aff.statut === 'en_cours' && aff.date_retour_prevue && new Date(aff.date_retour_prevue) < new Date();

  return (
    <>
      <PageHeader
        title="Affectations"
        subtitle={meta ? `${meta.total} affectation(s)` : ''}
        actions={canManage() && <button className="btn btn-primary btn-sm" onClick={() => setShowCreate(true)}><i className="bi bi-plus-lg me-1" />Nouvelle affectation</button>}
      />

      <div className="card mb-3 p-3">
        <div className="row g-2">
          <div className="col-md-4"><SearchBar value={filters.search} onChange={v => setFilters(f => ({ ...f, search: v, page: 1 }))} placeholder="Nom du matériel, référence..." /></div>
          <div className="col-md-3">
            <select className="form-select form-select-sm" value={filters.statut} onChange={e => setFilters(f => ({ ...f, statut: e.target.value, page: 1 }))}>
              <option value="">Tous les statuts</option>
              <option value="en_cours">En cours</option>
              <option value="retourne">Retournés</option>
              <option value="en_retard">En retard</option>
            </select>
          </div>
          <div className="col-md-2">
            <input type="date" className="form-control form-control-sm" placeholder="Date début" onChange={e => setFilters(f => ({ ...f, date_debut: e.target.value, page: 1 }))} />
          </div>
          <div className="col-md-2">
            <input type="date" className="form-control form-control-sm" placeholder="Date fin" onChange={e => setFilters(f => ({ ...f, date_fin: e.target.value, page: 1 }))} />
          </div>
        </div>
      </div>

      <div className="card">
        <div className="table-responsive">
          {loading ? <LoadingSpinner /> : (
            <table className="table-modern w-100">
              <thead>
                <tr>
                  <th>Matériel</th>
                  <th>Bénéficiaire</th>
                  <th>Salle</th>
                  <th>Qté</th>
                  <th>Date affectation</th>
                  <th>Retour prévu</th>
                  <th>Statut</th>
                  <th>Affecté par</th>
                  {canManage() && <th>Actions</th>}
                </tr>
              </thead>
              <tbody>
                {items.length === 0
                  ? <tr><td colSpan={9}><EmptyState icon="bi-arrow-left-right" text="Aucune affectation" /></td></tr>
                  : items.map(aff => (
                    <tr key={aff.id} className={isRetard(aff) ? 'table-danger' : ''}>
                      <td>
                        <div className="fw-600 fs-13">{aff.materiel?.nom}</div>
                        <div className="fs-12 text-muted">{aff.materiel?.reference}</div>
                      </td>
                      <td className="fs-13">{aff.beneficiaire?.name || <span className="text-muted">—</span>}</td>
                      <td className="fs-13">{aff.salle?.nom || <span className="text-muted">—</span>}</td>
                      <td className="fw-600">{aff.quantite}</td>
                      <td className="fs-13">{fmt(aff.date_affectation)}</td>
                      <td className="fs-13">
                        {aff.date_retour_prevue
                          ? <span className={isRetard(aff) ? 'text-danger fw-600' : ''}>{fmt(aff.date_retour_prevue)}</span>
                          : <span className="text-muted">—</span>
                        }
                      </td>
                      <td>
                        {isRetard(aff)
                          ? <StatusBadge status="en_retard" />
                          : <StatusBadge status={aff.statut} />
                        }
                      </td>
                      <td className="fs-12 text-muted">{aff.user?.name}</td>
                      {canManage() && (
                        <td>
                          <div className="d-flex gap-1">
                            {aff.statut === 'en_cours' && (
                              <button className="btn btn-sm btn-outline-success" onClick={() => setRetourItem(aff)} title="Enregistrer retour">
                                <i className="bi bi-arrow-left-circle" />
                              </button>
                            )}
                            {aff.statut !== 'en_cours' && (
                              <button className="btn btn-sm btn-outline-danger" onClick={() => setDeleteItem(aff)} title="Supprimer">
                                <i className="bi bi-trash" />
                              </button>
                            )}
                          </div>
                        </td>
                      )}
                    </tr>
                  ))
                }
              </tbody>
            </table>
          )}
        </div>
        <div className="p-3"><Pagination meta={meta} onPageChange={p => setFilters(f => ({ ...f, page: p }))} /></div>
      </div>

      {showCreate && <AffectationModal onClose={() => setShowCreate(false)} onSaved={() => { setShowCreate(false); fetchItems(); }} />}
      {retourItem && <RetourModal affectation={retourItem} onClose={() => setRetourItem(null)} onSaved={() => { setRetourItem(null); fetchItems(); }} />}
      <ConfirmModal
        show={!!deleteItem}
        title="Supprimer l'affectation"
        message={<>Supprimer cette affectation pour <strong>{deleteItem?.materiel?.nom}</strong> ?</>}
        onConfirm={handleDelete}
        onCancel={() => setDeleteItem(null)}
        loading={deleteLoading}
      />
    </>
  );
}
