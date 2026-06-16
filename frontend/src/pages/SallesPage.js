import React, { useState, useEffect, useCallback } from 'react';
import { toast } from 'react-toastify';
import { salleService } from '../services/api';
import { Pagination, SearchBar, StatusBadge, ConfirmModal, LoadingSpinner, EmptyState, PageHeader } from '../components/common';
import { useAuth } from '../context/AuthContext';

const TYPES = { salle_de_classe: 'Salle de classe', laboratoire: 'Laboratoire', bureau: 'Bureau', amphi: 'Amphithéâtre', autre: 'Autre' };
const STATUTS = ['active', 'inactive', 'en_travaux'];

function SalleForm({ item, etablissements, onSubmit, loading, errors }) {
  const [form, setForm] = useState({
    etablissement_id: item?.etablissement_id || (etablissements[0]?.id || ''),
    nom: item?.nom || '', code: item?.code || '', type: item?.type || 'salle_de_classe',
    capacite: item?.capacite || '', batiment: item?.batiment || '',
    etage: item?.etage || '', statut: item?.statut || 'active', description: item?.description || '',
  });
  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));
  const handleSubmit = (e) => { e.preventDefault(); onSubmit(form); };

  return (
    <form onSubmit={handleSubmit}>
      <div className="row g-3">
        <div className="col-md-8">
          <label className="form-label">Nom *</label>
          <input className={`form-control ${errors.nom ? 'is-invalid' : ''}`} value={form.nom} onChange={e => set('nom', e.target.value)} required />
          {errors.nom && <div className="invalid-feedback">{errors.nom[0]}</div>}
        </div>
        <div className="col-md-4">
          <label className="form-label">Code *</label>
          <input className={`form-control ${errors.code ? 'is-invalid' : ''}`} value={form.code} onChange={e => set('code', e.target.value)} required />
          {errors.code && <div className="invalid-feedback">{errors.code[0]}</div>}
        </div>
        <div className="col-md-4">
          <label className="form-label">Type *</label>
          <select className="form-select" value={form.type} onChange={e => set('type', e.target.value)} required>
            {Object.entries(TYPES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </div>
        <div className="col-md-4">
          <label className="form-label">Capacité</label>
          <input type="number" min="0" className="form-control" value={form.capacite} onChange={e => set('capacite', e.target.value)} />
        </div>
        <div className="col-md-4">
          <label className="form-label">Statut *</label>
          <select className="form-select" value={form.statut} onChange={e => set('statut', e.target.value)} required>
            {STATUTS.map(s => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
          </select>
        </div>
        <div className="col-md-6">
          <label className="form-label">Bâtiment</label>
          <input className="form-control" value={form.batiment} onChange={e => set('batiment', e.target.value)} />
        </div>
        <div className="col-md-6">
          <label className="form-label">Étage</label>
          <input className="form-control" value={form.etage} onChange={e => set('etage', e.target.value)} />
        </div>
        <div className="col-12">
          <label className="form-label">Description</label>
          <textarea className="form-control" rows={2} value={form.description} onChange={e => set('description', e.target.value)} />
        </div>
      </div>
      <div className="modal-footer px-0 pb-0 mt-3">
        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? <span className="spinner-border spinner-border-sm me-2" /> : <i className="bi bi-check2 me-2" />}
          {item ? 'Mettre à jour' : 'Enregistrer'}
        </button>
      </div>
    </form>
  );
}

export default function SallesPage() {
  const { canManage } = useAuth();
  const [salles, setSalles] = useState([]);
  const [meta, setMeta] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ search: '', statut: '', page: 1, per_page: 15 });
  const [showModal, setShowModal] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [deleteItem, setDeleteItem] = useState(null);
  const [formLoading, setFormLoading] = useState(false);
  const [formErrors, setFormErrors] = useState({});
  const [deleteLoading, setDeleteLoading] = useState(false);

  const fetchSalles = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await salleService.getAll(filters);
      setSalles(data.data); setMeta(data);
    } catch { toast.error('Erreur chargement'); }
    finally { setLoading(false); }
  }, [filters]);

  useEffect(() => { fetchSalles(); }, [fetchSalles]);

  const handleSave = async (form) => {
    setFormLoading(true); setFormErrors({});
    try {
      // need etablissement_id: use 1 as default
      const payload = { ...form, etablissement_id: form.etablissement_id || 1 };
      if (editItem) await salleService.update(editItem.id, payload);
      else await salleService.create(payload);
      toast.success(editItem ? 'Salle mise à jour' : 'Salle créée');
      setShowModal(false); fetchSalles();
    } catch (err) {
      if (err.response?.status === 422) setFormErrors(err.response.data.errors || {});
      else toast.error(err.response?.data?.message || 'Erreur serveur');
    } finally { setFormLoading(false); }
  };

  const handleDelete = async () => {
    setDeleteLoading(true);
    try {
      await salleService.delete(deleteItem.id);
      toast.success('Salle supprimée');
      setDeleteItem(null); fetchSalles();
    } catch (err) { toast.error(err.response?.data?.message || 'Erreur'); }
    finally { setDeleteLoading(false); }
  };

  return (
    <>
      <PageHeader
        title="Gestion des salles"
        subtitle={meta ? `${meta.total} salle(s)` : ''}
        actions={canManage() && <button className="btn btn-primary btn-sm" onClick={() => { setEditItem(null); setShowModal(true); }}><i className="bi bi-plus-lg me-1" />Ajouter</button>}
      />
      <div className="card mb-3 p-3">
        <div className="row g-2">
          <div className="col-md-4"><SearchBar value={filters.search} onChange={v => setFilters(f => ({ ...f, search: v, page: 1 }))} placeholder="Nom, code..." /></div>
          <div className="col-md-3">
            <select className="form-select form-select-sm" value={filters.statut} onChange={e => setFilters(f => ({ ...f, statut: e.target.value, page: 1 }))}>
              <option value="">Tous statuts</option>
              {STATUTS.map(s => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
            </select>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="table-responsive">
          {loading ? <LoadingSpinner /> : (
            <table className="table-modern w-100">
              <thead>
                <tr>
                  <th>Salle</th>
                  <th>Code</th>
                  <th>Type</th>
                  <th>Capacité</th>
                  <th>Bâtiment</th>
                  <th>Matériels</th>
                  <th>Statut</th>
                  {canManage() && <th>Actions</th>}
                </tr>
              </thead>
              <tbody>
                {salles.length === 0
                  ? <tr><td colSpan={8}><EmptyState icon="bi-building" text="Aucune salle" /></td></tr>
                  : salles.map(s => (
                      <tr key={s.id}>
                        <td className="fw-600">{s.nom}</td>
                        <td><code>{s.code}</code></td>
                        <td className="fs-13">{TYPES[s.type] || s.type}</td>
                        <td className="fs-13">{s.capacite || '—'}</td>
                        <td className="fs-13">{s.batiment ? `${s.batiment}${s.etage ? ` / ${s.etage}` : ''}` : '—'}</td>
                        <td><span className="badge bg-primary bg-opacity-10 text-primary">{s.materiels_count}</span></td>
                        <td><StatusBadge status={s.statut} /></td>
                        {canManage() && (
                          <td>
                            <div className="d-flex gap-1">
                              <button className="btn btn-sm btn-outline-primary" onClick={() => { setEditItem(s); setShowModal(true); }}><i className="bi bi-pencil" /></button>
                              <button className="btn btn-sm btn-outline-danger" onClick={() => setDeleteItem(s)}><i className="bi bi-trash" /></button>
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

      {showModal && (
        <div className="modal show d-block" style={{ background: 'rgba(0,0,0,0.5)', zIndex: 1055 }}>
          <div className="modal-dialog modal-lg modal-dialog-centered">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title"><i className={`bi ${editItem ? 'bi-pencil' : 'bi-plus-circle'} me-2 text-primary`} />{editItem ? 'Modifier la salle' : 'Ajouter une salle'}</h5>
                <button className="btn-close" onClick={() => setShowModal(false)} />
              </div>
              <div className="modal-body">
                <SalleForm item={editItem} etablissements={[{ id: 1 }]} onSubmit={handleSave} loading={formLoading} errors={formErrors} />
              </div>
            </div>
          </div>
        </div>
      )}

      <ConfirmModal
        show={!!deleteItem}
        title="Supprimer la salle"
        message={<>Supprimer <strong>{deleteItem?.nom}</strong> ?</>}
        onConfirm={handleDelete}
        onCancel={() => setDeleteItem(null)}
        loading={deleteLoading}
      />
    </>
  );
}
