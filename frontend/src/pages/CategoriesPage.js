// ─── frontend/src/pages/CategoriesPage.js ────────────────────────────────────
import React, { useState, useEffect, useCallback } from 'react';
import { toast } from 'react-toastify';
import { categorieService } from '../services/api';
import { ConfirmModal, LoadingSpinner, EmptyState, PageHeader } from '../components/common';
import { useAuth } from '../context/AuthContext';

// Common Bootstrap Icons for categories
const ICONES = [
  'bi-laptop', 'bi-pc-display', 'bi-phone', 'bi-tablet', 'bi-printer',
  'bi-router', 'bi-camera', 'bi-camera-video', 'bi-projector', 'bi-tv',
  'bi-speaker', 'bi-headphones', 'bi-keyboard', 'bi-mouse', 'bi-usb-drive',
  'bi-hdd', 'bi-server', 'bi-wifi', 'bi-plug', 'bi-battery',
  'bi-tools', 'bi-wrench', 'bi-scissors', 'bi-table', 'bi-archive',
  'bi-box', 'bi-bookshelf', 'bi-lamp', 'bi-fan', 'bi-thermometer',
];

// ── Modal: create or edit a category ─────────────────────────────────────────
function CategorieModal({ item, onClose, onSaved }) {
  const [form, setFormState] = useState({
    nom: item?.nom || '',
    code: item?.code || '',
    icone: item?.icone || 'bi-box',
    description: item?.description || '',
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const set = (k, v) => { setFormState(p => ({ ...p, [k]: v })); setErrors(p => ({ ...p, [k]: null })); };

  // Auto-generate code from nom if creating new
  const handleNomChange = (v) => {
    set('nom', v);
    if (!item) {
      const code = v.toUpperCase().replace(/\s+/g, '-').replace(/[^A-Z0-9-]/g, '').slice(0, 10);
      set('code', code);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true); setErrors({});
    try {
      if (item) await categorieService.update(item.id, form);
      else await categorieService.create(form);
      toast.success(item ? 'Catégorie mise à jour' : 'Catégorie créée');
      onSaved();
    } catch (err) {
      if (err.response?.status === 422) setErrors(err.response.data.errors || {});
      else toast.error(err.response?.data?.message || 'Erreur serveur');
    } finally { setLoading(false); }
  };

  const err = (k) => errors[k] ? <div className="invalid-feedback d-block">{errors[k][0]}</div> : null;

  return (
    <div className="modal show d-block" style={{ background: 'rgba(0,0,0,0.5)', zIndex: 1055 }}>
      <div className="modal-dialog modal-dialog-centered">
        <div className="modal-content">
          <div className="modal-header">
            <h5 className="modal-title">
              <i className={`bi ${item ? 'bi-pencil' : 'bi-tags'} me-2 text-primary`} />
              {item ? 'Modifier la catégorie' : 'Nouvelle catégorie'}
            </h5>
            <button className="btn-close" onClick={onClose} />
          </div>
          <form onSubmit={handleSubmit}>
            <div className="modal-body">
              <div className="row g-3">

                {/* Nom field */}
                <div className="col-12">
                  <label className="form-label">Nom *</label>
                  <input
                    className={`form-control ${errors.nom ? 'is-invalid' : ''}`}
                    value={form.nom}
                    onChange={e => handleNomChange(e.target.value)}
                    placeholder="ex: Informatique"
                    required
                  />
                  {err('nom')}
                </div>

                {/* Code field — auto-generated but editable */}
                <div className="col-12">
                  <label className="form-label">Code *</label>
                  <input
                    className={`form-control ${errors.code ? 'is-invalid' : ''}`}
                    value={form.code}
                    onChange={e => set('code', e.target.value.toUpperCase())}
                    placeholder="ex: INFO"
                    required
                  />
                  <div className="form-text">Code unique, lettres majuscules et chiffres uniquement.</div>
                  {err('code')}
                </div>

                {/* Icon picker */}
                <div className="col-12">
                  <label className="form-label">Icône</label>
                  <div className="d-flex flex-wrap gap-1 p-2 border rounded-2" style={{ maxHeight: 140, overflowY: 'auto' }}>
                    {ICONES.map(ic => (
                      <button
                        key={ic}
                        type="button"
                        title={ic}
                        onClick={() => set('icone', ic)}
                        className={`btn btn-sm ${form.icone === ic ? 'btn-primary' : 'btn-outline-secondary'}`}
                        style={{ width: 36, height: 36, padding: 0 }}
                      >
                        <i className={`bi ${ic}`} />
                      </button>
                    ))}
                  </div>
                  {/* Preview of selected icon */}
                  <div className="mt-2 d-flex align-items-center gap-2">
                    <div className="stat-icon blue" style={{ width: 36, height: 36, fontSize: 16, borderRadius: 8 }}>
                      <i className={`bi ${form.icone}`} />
                    </div>
                    <span className="fs-12 text-muted">Aperçu : {form.icone}</span>
                  </div>
                </div>

                {/* Description field */}
                <div className="col-12">
                  <label className="form-label">Description</label>
                  <textarea
                    className="form-control"
                    rows={2}
                    value={form.description}
                    onChange={e => set('description', e.target.value)}
                    placeholder="Description optionnelle..."
                  />
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button type="button" className="btn btn-light" onClick={onClose}>Annuler</button>
              <button type="submit" className="btn btn-primary" disabled={loading}>
                {loading ? <span className="spinner-border spinner-border-sm me-2" /> : <i className="bi bi-check2 me-2" />}
                {item ? 'Mettre à jour' : 'Créer'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

// ── Main page ─────────────────────────────────────────────────────────────────
export default function CategoriesPage() {
  const { canManage } = useAuth();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [deleteItem, setDeleteItem] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const fetchCategories = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await categorieService.getAll();
      setCategories(data);
    } catch { toast.error('Erreur chargement'); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchCategories(); }, [fetchCategories]);

  const handleDelete = async () => {
    setDeleteLoading(true);
    try {
      await categorieService.delete(deleteItem.id);
      toast.success('Catégorie supprimée');
      setDeleteItem(null);
      fetchCategories();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Erreur suppression');
    } finally { setDeleteLoading(false); }
  };

  return (
    <>
      <PageHeader
        title="Catégories de matériels"
        subtitle={`${categories.length} catégorie(s)`}
        actions={canManage() && (
          <button className="btn btn-primary btn-sm" onClick={() => { setEditItem(null); setShowModal(true); }}>
            <i className="bi bi-plus-lg me-1" />Nouvelle catégorie
          </button>
        )}
      />

      {/* ── Categories displayed as a responsive grid of cards ── */}
      {loading ? <LoadingSpinner /> : categories.length === 0 ? (
        <EmptyState icon="bi-tags" text="Aucune catégorie" action={
          canManage() && <button className="btn btn-primary btn-sm mt-2" onClick={() => { setEditItem(null); setShowModal(true); }}>Ajouter une catégorie</button>
        } />
      ) : (
        <div className="row g-3">
          {categories.map(cat => (
            <div key={cat.id} className="col-xl-3 col-lg-4 col-md-6">
              <div className="card h-100 position-relative overflow-hidden">
                {/* Decorative background accent */}
                <div style={{ position: 'absolute', top: -20, right: -20, width: 80, height: 80, background: 'rgba(13,110,253,0.06)', borderRadius: '50%' }} />

                <div className="card-body p-4">
                  <div className="d-flex align-items-start justify-content-between mb-3">
                    {/* Category icon */}
                    <div className="stat-icon blue" style={{ width: 48, height: 48, borderRadius: 12, fontSize: 20 }}>
                      <i className={`bi ${cat.icone || 'bi-box'}`} />
                    </div>
                    {/* Actions (edit / delete) */}
                    {canManage() && (
                      <div className="d-flex gap-1">
                        <button
                          className="btn btn-sm btn-outline-primary"
                          onClick={() => { setEditItem(cat); setShowModal(true); }}
                          title="Modifier"
                        >
                          <i className="bi bi-pencil" />
                        </button>
                        <button
                          className="btn btn-sm btn-outline-danger"
                          onClick={() => setDeleteItem(cat)}
                          title="Supprimer"
                        >
                          <i className="bi bi-trash" />
                        </button>
                      </div>
                    )}
                  </div>

                  <h6 className="fw-700 mb-1">{cat.nom}</h6>
                  <code className="fs-12 text-muted">{cat.code}</code>

                  {cat.description && (
                    <p className="fs-12 text-muted mt-2 mb-0 text-truncate-2">{cat.description}</p>
                  )}

                  {/* Material count badge */}
                  <div className="mt-3 pt-3 border-top d-flex align-items-center gap-2">
                    <i className="bi bi-pc-display text-muted fs-13" />
                    <span className="fs-13 text-muted">
                      <strong className="text-dark">{cat.materiels_count ?? 0}</strong> matériel(s)
                    </span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ── Create/Edit modal ── */}
      {showModal && (
        <CategorieModal
          item={editItem}
          onClose={() => setShowModal(false)}
          onSaved={() => { setShowModal(false); fetchCategories(); }}
        />
      )}

      {/* ── Delete confirmation ── */}
      <ConfirmModal
        show={!!deleteItem}
        title="Supprimer la catégorie"
        message={<>Supprimer la catégorie <strong>{deleteItem?.nom}</strong> ? Elle ne doit contenir aucun matériel.</>}
        onConfirm={handleDelete}
        onCancel={() => setDeleteItem(null)}
        loading={deleteLoading}
      />
    </>
  );
}
