import React, { useState, useEffect, useCallback } from 'react';
import { toast } from 'react-toastify';
import { userService } from '../services/api';
import { Pagination, SearchBar, StatusBadge, ConfirmModal, LoadingSpinner, EmptyState, PageHeader } from '../components/common';

export default function UsersPage() {
  const [items, setItems] = useState([]);
  const [meta, setMeta] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ search: '', role: '', page: 1, per_page: 15 });
  const [showModal, setShowModal] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [deleteItem, setDeleteItem] = useState(null);
  const [formLoading, setFormLoading] = useState(false);
  const [formErrors, setFormErrors] = useState({});
  const [deleteLoading, setDeleteLoading] = useState(false);

  const emptyForm = { name: '', email: '', password: '', role: 'utilisateur', telephone: '', actif: true };
  const [form, setFormState] = useState(emptyForm);

  const fetchItems = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await userService.getAll(filters);
      setItems(data.data); setMeta(data);
    } catch { toast.error('Erreur chargement'); }
    finally { setLoading(false); }
  }, [filters]);

  useEffect(() => { fetchItems(); }, [fetchItems]);

  const openModal = (item = null) => {
    setEditItem(item);
    setFormState(item ? { name: item.name, email: item.email, password: '', role: item.role, telephone: item.telephone || '', actif: item.actif } : emptyForm);
    setFormErrors({});
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormLoading(true); setFormErrors({});
    try {
      const payload = { ...form };
      if (!payload.password) delete payload.password;
      if (editItem) await userService.update(editItem.id, payload);
      else await userService.create(payload);
      toast.success(editItem ? 'Utilisateur mis à jour' : 'Utilisateur créé');
      setShowModal(false); fetchItems();
    } catch (err) {
      if (err.response?.status === 422) setFormErrors(err.response.data.errors || {});
      else toast.error(err.response?.data?.message || 'Erreur');
    } finally { setFormLoading(false); }
  };

  const handleToggleActif = async (user) => {
    try {
      const { data } = await userService.toggleActif(user.id);
      toast.success(data.message);
      fetchItems();
    } catch { toast.error('Erreur'); }
  };

  const handleDelete = async () => {
    setDeleteLoading(true);
    try {
      await userService.delete(deleteItem.id);
      toast.success('Utilisateur supprimé');
      setDeleteItem(null); fetchItems();
    } catch (err) { toast.error(err.response?.data?.message || 'Erreur'); }
    finally { setDeleteLoading(false); }
  };

  const set = (k, v) => { setFormState(p => ({ ...p, [k]: v })); setFormErrors(p => ({ ...p, [k]: null })); };
  const err = (k) => formErrors[k] ? <div className="invalid-feedback d-block">{formErrors[k][0]}</div> : null;

  const ROLE_ICONS = { admin: 'bi-shield-fill-check text-purple', technicien: 'bi-wrench-adjustable text-primary', utilisateur: 'bi-person text-secondary' };

  return (
    <>
      <PageHeader
        title="Gestion des utilisateurs"
        subtitle={meta ? `${meta.total} utilisateur(s)` : ''}
        actions={<button className="btn btn-primary btn-sm" onClick={() => openModal()}><i className="bi bi-person-plus me-1" />Ajouter</button>}
      />

      <div className="card mb-3 p-3">
        <div className="row g-2">
          <div className="col-md-4"><SearchBar value={filters.search} onChange={v => setFilters(f => ({ ...f, search: v, page: 1 }))} placeholder="Nom, email..." /></div>
          <div className="col-md-3">
            <select className="form-select form-select-sm" value={filters.role} onChange={e => setFilters(f => ({ ...f, role: e.target.value, page: 1 }))}>
              <option value="">Tous les rôles</option>
              <option value="admin">Admin</option>
              <option value="technicien">Technicien</option>
              <option value="utilisateur">Utilisateur</option>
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
                  <th>Utilisateur</th>
                  <th>Email</th>
                  <th>Rôle</th>
                  <th>Téléphone</th>
                  <th>Dernière connexion</th>
                  <th>Statut</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {items.length === 0
                  ? <tr><td colSpan={7}><EmptyState icon="bi-people" text="Aucun utilisateur" /></td></tr>
                  : items.map(u => (
                    <tr key={u.id}>
                      <td>
                        <div className="d-flex align-items-center gap-2">
                          <div className="stat-icon blue" style={{ width: 34, height: 34, borderRadius: 50, fontSize: 13, fontWeight: 700 }}>
                            {u.name.charAt(0).toUpperCase()}
                          </div>
                          <div className="fw-600 fs-13">{u.name}</div>
                        </div>
                      </td>
                      <td className="fs-13">{u.email}</td>
                      <td>
                        <span className="d-flex align-items-center gap-1 fs-13">
                          <i className={`bi ${ROLE_ICONS[u.role] || 'bi-person'}`} />
                          <StatusBadge status={u.role} />
                        </span>
                      </td>
                      <td className="fs-13">{u.telephone || '—'}</td>
                      <td className="fs-12 text-muted">
                        {u.last_login_at ? new Date(u.last_login_at).toLocaleDateString('fr-FR') : 'Jamais'}
                      </td>
                      <td>
                        <div className="form-check form-switch mb-0">
                          <input className="form-check-input" type="checkbox" checked={u.actif} onChange={() => handleToggleActif(u)} />
                        </div>
                      </td>
                      <td>
                        <div className="d-flex gap-1">
                          <button className="btn btn-sm btn-outline-primary" onClick={() => openModal(u)} title="Modifier">
                            <i className="bi bi-pencil" />
                          </button>
                          <button className="btn btn-sm btn-outline-danger" onClick={() => setDeleteItem(u)} title="Supprimer">
                            <i className="bi bi-trash" />
                          </button>
                        </div>
                      </td>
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
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title"><i className={`bi ${editItem ? 'bi-pencil' : 'bi-person-plus'} me-2 text-primary`} />{editItem ? 'Modifier l\'utilisateur' : 'Nouvel utilisateur'}</h5>
                <button className="btn-close" onClick={() => setShowModal(false)} />
              </div>
              <form onSubmit={handleSubmit}>
                <div className="modal-body">
                  <div className="row g-3">
                    <div className="col-12">
                      <label className="form-label">Nom complet *</label>
                      <input className={`form-control ${formErrors.name ? 'is-invalid' : ''}`} value={form.name} onChange={e => set('name', e.target.value)} required />
                      {err('name')}
                    </div>
                    <div className="col-12">
                      <label className="form-label">Email *</label>
                      <input type="email" className={`form-control ${formErrors.email ? 'is-invalid' : ''}`} value={form.email} onChange={e => set('email', e.target.value)} required />
                      {err('email')}
                    </div>
                    <div className="col-12">
                      <label className="form-label">{editItem ? 'Nouveau mot de passe (laisser vide pour ne pas changer)' : 'Mot de passe *'}</label>
                      <input type="password" className={`form-control ${formErrors.password ? 'is-invalid' : ''}`} value={form.password} onChange={e => set('password', e.target.value)} required={!editItem} placeholder={editItem ? '••••••••' : ''} />
                      {err('password')}
                    </div>
                    <div className="col-md-6">
                      <label className="form-label">Rôle *</label>
                      <select className="form-select" value={form.role} onChange={e => set('role', e.target.value)} required>
                        <option value="admin">Admin</option>
                        <option value="technicien">Technicien</option>
                        <option value="utilisateur">Utilisateur</option>
                      </select>
                    </div>
                    <div className="col-md-6">
                      <label className="form-label">Téléphone</label>
                      <input className="form-control" value={form.telephone} onChange={e => set('telephone', e.target.value)} />
                    </div>
                    <div className="col-12">
                      <div className="form-check form-switch">
                        <input className="form-check-input" type="checkbox" id="actifSwitch" checked={form.actif} onChange={e => set('actif', e.target.checked)} />
                        <label className="form-check-label" htmlFor="actifSwitch">Compte actif</label>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="modal-footer">
                  <button type="button" className="btn btn-light" onClick={() => setShowModal(false)}>Annuler</button>
                  <button type="submit" className="btn btn-primary" disabled={formLoading}>
                    {formLoading ? <span className="spinner-border spinner-border-sm me-2" /> : null}
                    {editItem ? 'Mettre à jour' : 'Créer'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      <ConfirmModal
        show={!!deleteItem}
        title="Supprimer l'utilisateur"
        message={<>Supprimer <strong>{deleteItem?.name}</strong> ? Cette action est irréversible.</>}
        onConfirm={handleDelete}
        onCancel={() => setDeleteItem(null)}
        loading={deleteLoading}
      />
    </>
  );
}
