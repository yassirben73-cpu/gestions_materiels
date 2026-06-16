import React, { useState, useEffect, useCallback } from 'react';
import { toast } from 'react-toastify';
import { fournisseurService } from '../services/api';
import { Pagination, SearchBar, StatusBadge, ConfirmModal, LoadingSpinner, EmptyState, PageHeader } from '../components/common';
import { useAuth } from '../context/AuthContext';

export default function FournisseursPage() {
  const { canManage } = useAuth();
  const [items, setItems] = useState([]);
  const [meta, setMeta] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ search: '', statut: '', page: 1, per_page: 15 });
  const [showModal, setShowModal] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [deleteItem, setDeleteItem] = useState(null);
  const [formLoading, setFormLoading] = useState(false);
  const [formErrors, setFormErrors] = useState({});
  const [deleteLoading, setDeleteLoading] = useState(false);

  const emptyForm = { nom: '', contact: '', email: '', telephone: '', adresse: '', ville: '', pays: 'Maroc', site_web: '', statut: 'actif', notes: '' };
  const [form, setForm] = useState(emptyForm);

  const fetchItems = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await fournisseurService.getAll(filters);
      setItems(data.data); setMeta(data);
    } catch { toast.error('Erreur chargement'); }
    finally { setLoading(false); }
  }, [filters]);

  useEffect(() => { fetchItems(); }, [fetchItems]);

  const openModal = (item = null) => {
    setEditItem(item);
    setForm(item ? { nom: item.nom, contact: item.contact || '', email: item.email || '', telephone: item.telephone || '', adresse: item.adresse || '', ville: item.ville || '', pays: item.pays || 'Maroc', site_web: item.site_web || '', statut: item.statut, notes: item.notes || '' } : emptyForm);
    setFormErrors({});
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormLoading(true); setFormErrors({});
    try {
      if (editItem) await fournisseurService.update(editItem.id, form);
      else await fournisseurService.create(form);
      toast.success(editItem ? 'Fournisseur mis à jour' : 'Fournisseur créé');
      setShowModal(false); fetchItems();
    } catch (err) {
      if (err.response?.status === 422) setFormErrors(err.response.data.errors || {});
      else toast.error(err.response?.data?.message || 'Erreur');
    } finally { setFormLoading(false); }
  };

  const handleDelete = async () => {
    setDeleteLoading(true);
    try {
      await fournisseurService.delete(deleteItem.id);
      toast.success('Fournisseur supprimé');
      setDeleteItem(null); fetchItems();
    } catch (err) { toast.error(err.response?.data?.message || 'Erreur'); }
    finally { setDeleteLoading(false); }
  };

  const set = (k, v) => { setForm(p => ({ ...p, [k]: v })); setFormErrors(p => ({ ...p, [k]: null })); };
  const err = (k) => formErrors[k] ? <div className="invalid-feedback d-block">{formErrors[k][0]}</div> : null;

  return (
    <>
      <PageHeader title="Fournisseurs" subtitle={meta ? `${meta.total} fournisseur(s)` : ''}
        actions={canManage() && <button className="btn btn-primary btn-sm" onClick={() => openModal()}><i className="bi bi-plus-lg me-1" />Ajouter</button>}
      />
      <div className="card mb-3 p-3">
        <div className="row g-2">
          <div className="col-md-4"><SearchBar value={filters.search} onChange={v => setFilters(f => ({ ...f, search: v, page: 1 }))} /></div>
          <div className="col-md-3">
            <select className="form-select form-select-sm" value={filters.statut} onChange={e => setFilters(f => ({ ...f, statut: e.target.value, page: 1 }))}>
              <option value="">Tous</option>
              <option value="actif">Actifs</option>
              <option value="inactif">Inactifs</option>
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
                  <th>Fournisseur</th><th>Contact</th><th>Email</th><th>Téléphone</th>
                  <th>Ville</th><th>Matériels</th><th>Statut</th>
                  {canManage() && <th>Actions</th>}
                </tr>
              </thead>
              <tbody>
                {items.length === 0
                  ? <tr><td colSpan={8}><EmptyState icon="bi-truck" text="Aucun fournisseur" /></td></tr>
                  : items.map(f => (
                    <tr key={f.id}>
                      <td className="fw-600">{f.nom}</td>
                      <td className="fs-13">{f.contact || '—'}</td>
                      <td className="fs-13">{f.email ? <a href={`mailto:${f.email}`}>{f.email}</a> : '—'}</td>
                      <td className="fs-13">{f.telephone || '—'}</td>
                      <td className="fs-13">{f.ville || '—'}</td>
                      <td><span className="badge bg-primary bg-opacity-10 text-primary">{f.materiels_count}</span></td>
                      <td><StatusBadge status={f.statut} /></td>
                      {canManage() && (
                        <td>
                          <div className="d-flex gap-1">
                            <button className="btn btn-sm btn-outline-primary" onClick={() => openModal(f)}><i className="bi bi-pencil" /></button>
                            <button className="btn btn-sm btn-outline-danger" onClick={() => setDeleteItem(f)}><i className="bi bi-trash" /></button>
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
                <h5 className="modal-title"><i className="bi bi-truck me-2 text-primary" />{editItem ? 'Modifier' : 'Ajouter'} un fournisseur</h5>
                <button className="btn-close" onClick={() => setShowModal(false)} />
              </div>
              <form onSubmit={handleSubmit}>
                <div className="modal-body">
                  <div className="row g-3">
                    <div className="col-md-6"><label className="form-label">Nom *</label><input className={`form-control ${formErrors.nom ? 'is-invalid' : ''}`} value={form.nom} onChange={e => set('nom', e.target.value)} required />{err('nom')}</div>
                    <div className="col-md-6"><label className="form-label">Personne contact</label><input className="form-control" value={form.contact} onChange={e => set('contact', e.target.value)} /></div>
                    <div className="col-md-6"><label className="form-label">Email</label><input type="email" className={`form-control ${formErrors.email ? 'is-invalid' : ''}`} value={form.email} onChange={e => set('email', e.target.value)} />{err('email')}</div>
                    <div className="col-md-6"><label className="form-label">Téléphone</label><input className="form-control" value={form.telephone} onChange={e => set('telephone', e.target.value)} /></div>
                    <div className="col-md-6"><label className="form-label">Ville</label><input className="form-control" value={form.ville} onChange={e => set('ville', e.target.value)} /></div>
                    <div className="col-md-6"><label className="form-label">Pays</label><input className="form-control" value={form.pays} onChange={e => set('pays', e.target.value)} /></div>
                    <div className="col-md-6"><label className="form-label">Site web</label><input type="url" className="form-control" value={form.site_web} onChange={e => set('site_web', e.target.value)} /></div>
                    <div className="col-md-6"><label className="form-label">Statut *</label><select className="form-select" value={form.statut} onChange={e => set('statut', e.target.value)} required><option value="actif">Actif</option><option value="inactif">Inactif</option></select></div>
                    <div className="col-12"><label className="form-label">Adresse</label><textarea className="form-control" rows={2} value={form.adresse} onChange={e => set('adresse', e.target.value)} /></div>
                    <div className="col-12"><label className="form-label">Notes</label><textarea className="form-control" rows={2} value={form.notes} onChange={e => set('notes', e.target.value)} /></div>
                  </div>
                </div>
                <div className="modal-footer">
                  <button type="button" className="btn btn-light" onClick={() => setShowModal(false)}>Annuler</button>
                  <button type="submit" className="btn btn-primary" disabled={formLoading}>
                    {formLoading ? <span className="spinner-border spinner-border-sm me-2" /> : null}
                    {editItem ? 'Mettre à jour' : 'Enregistrer'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      <ConfirmModal
        show={!!deleteItem}
        title="Supprimer le fournisseur"
        message={<>Supprimer <strong>{deleteItem?.nom}</strong> ?</>}
        onConfirm={handleDelete}
        onCancel={() => setDeleteItem(null)}
        loading={deleteLoading}
      />
    </>
  );
}
