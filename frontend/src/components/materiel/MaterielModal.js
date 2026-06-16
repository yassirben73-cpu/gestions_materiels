import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { materielService } from '../../services/api';

const ETATS = ['neuf', 'bon', 'moyen', 'mauvais', 'hors_service'];
const STATUTS = ['disponible', 'affecte', 'en_reparation', 'retire'];
const API_BASE = process.env.REACT_APP_API_URL?.replace('/api', '') || 'http://localhost:8000';

const emptyForm = {
  nom: '', reference: '', numero_serie: '', categorie_id: '', salle_id: '',
  fournisseur_id: '', etat: 'bon', statut: 'disponible', quantite: 1,
  quantite_disponible: '', prix_achat: '', date_achat: '', date_garantie: '',
  description: '', remarque: '', image: null,
};

export default function MaterielModal({ item, categories, salles, fournisseurs, onClose, onSaved }) {
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [preview, setPreview] = useState(null);

  useEffect(() => {
    if (item) {
      setForm({
        nom: item.nom || '', reference: item.reference || '',
        numero_serie: item.numero_serie || '', categorie_id: item.categorie_id || '',
        salle_id: item.salle_id || '', fournisseur_id: item.fournisseur_id || '',
        etat: item.etat || 'bon', statut: item.statut || 'disponible',
        quantite: item.quantite || 1, quantite_disponible: item.quantite_disponible ?? '',
        prix_achat: item.prix_achat || '', date_achat: item.date_achat || '',
        date_garantie: item.date_garantie || '', description: item.description || '',
        remarque: item.remarque || '', image: null,
      });
      if (item.image_url) setPreview(item.image_url);
      else if (item.image) setPreview(`${API_BASE}/storage/${item.image}`);
    }
  }, [item]);

  const set = (key, val) => {
    setForm(prev => ({ ...prev, [key]: val }));
    setErrors(prev => ({ ...prev, [key]: null }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      set('image', file);
      setPreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrors({});
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => {
        if (v !== null && v !== '') fd.append(k, v);
      });
      if (item) {
        await materielService.update(item.id, fd);
        toast.success('Matériel mis à jour');
      } else {
        await materielService.create(fd);
        toast.success('Matériel créé avec succès');
      }
      onSaved();
    } catch (err) {
      if (err.response?.status === 422) {
        setErrors(err.response.data.errors || {});
        toast.error('Veuillez corriger les erreurs');
      } else {
        toast.error(err.response?.data?.message || 'Erreur serveur');
      }
    } finally { setLoading(false); }
  };

  const fieldError = (key) => errors[key] ? <div className="invalid-feedback d-block">{errors[key][0]}</div> : null;

  return (
    <div className="modal show d-block" style={{ background: 'rgba(0,0,0,0.5)', zIndex: 1055 }}>
      <div className="modal-dialog modal-xl modal-dialog-scrollable modal-dialog-centered">
        <div className="modal-content">
          <div className="modal-header">
            <h5 className="modal-title">
              <i className={`bi ${item ? 'bi-pencil' : 'bi-plus-circle'} me-2 text-primary`} />
              {item ? 'Modifier le matériel' : 'Ajouter un matériel'}
            </h5>
            <button className="btn-close" onClick={onClose} />
          </div>
          <form onSubmit={handleSubmit}>
            <div className="modal-body" style={{ maxHeight: '70vh', overflowY: 'auto' }}>
              <div className="row g-3">
                {/* Informations générales */}
                <div className="col-12"><h6 className="fw-700 text-primary border-bottom pb-2">Informations générales</h6></div>
                
                <div className="col-md-6">
                  <label className="form-label">Nom du matériel *</label>
                  <input className={`form-control ${errors.nom ? 'is-invalid' : ''}`} value={form.nom} onChange={e => set('nom', e.target.value)} required />
                  {fieldError('nom')}
                </div>
                <div className="col-md-3">
                  <label className="form-label">Référence *</label>
                  <input className={`form-control ${errors.reference ? 'is-invalid' : ''}`} value={form.reference} onChange={e => set('reference', e.target.value)} required />
                  {fieldError('reference')}
                </div>
                <div className="col-md-3">
                  <label className="form-label">Numéro de série</label>
                  <input className="form-control" value={form.numero_serie} onChange={e => set('numero_serie', e.target.value)} />
                </div>
                <div className="col-md-4">
                  <label className="form-label">Catégorie *</label>
                  <select className={`form-select ${errors.categorie_id ? 'is-invalid' : ''}`} value={form.categorie_id} onChange={e => set('categorie_id', e.target.value)} required>
                    <option value="">Choisir...</option>
                    {categories.map(c => <option key={c.id} value={c.id}>{c.nom}</option>)}
                  </select>
                  {fieldError('categorie_id')}
                </div>
                <div className="col-md-4">
                  <label className="form-label">Salle</label>
                  <select className="form-select" value={form.salle_id} onChange={e => set('salle_id', e.target.value)}>
                    <option value="">Aucune</option>
                    {salles.map(s => <option key={s.id} value={s.id}>{s.nom}</option>)}
                  </select>
                </div>
                <div className="col-md-4">
                  <label className="form-label">Fournisseur</label>
                  <select className="form-select" value={form.fournisseur_id} onChange={e => set('fournisseur_id', e.target.value)}>
                    <option value="">Aucun</option>
                    {fournisseurs.map(f => <option key={f.id} value={f.id}>{f.nom}</option>)}
                  </select>
                </div>

                {/* État et statut */}
                <div className="col-12"><h6 className="fw-700 text-primary border-bottom pb-2 mt-2">État & Quantités</h6></div>
                <div className="col-md-3">
                  <label className="form-label">État *</label>
                  <select className="form-select" value={form.etat} onChange={e => set('etat', e.target.value)} required>
                    {ETATS.map(e => <option key={e} value={e}>{e.replace('_', ' ')}</option>)}
                  </select>
                </div>
                <div className="col-md-3">
                  <label className="form-label">Statut *</label>
                  <select className="form-select" value={form.statut} onChange={e => set('statut', e.target.value)} required>
                    {STATUTS.map(s => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
                  </select>
                </div>
                <div className="col-md-3">
                  <label className="form-label">Quantité totale *</label>
                  <input type="number" min="1" className="form-control" value={form.quantite} onChange={e => set('quantite', e.target.value)} required />
                </div>
                <div className="col-md-3">
                  <label className="form-label">Quantité disponible</label>
                  <input type="number" min="0" className="form-control" value={form.quantite_disponible} onChange={e => set('quantite_disponible', e.target.value)} placeholder={form.quantite} />
                </div>

                {/* Achat */}
                <div className="col-12"><h6 className="fw-700 text-primary border-bottom pb-2 mt-2">Informations d'achat</h6></div>
                <div className="col-md-4">
                  <label className="form-label">Prix d'achat (MAD)</label>
                  <input type="number" min="0" step="0.01" className="form-control" value={form.prix_achat} onChange={e => set('prix_achat', e.target.value)} />
                </div>
                <div className="col-md-4">
                  <label className="form-label">Date d'achat</label>
                  <input type="date" className="form-control" value={form.date_achat} onChange={e => set('date_achat', e.target.value)} />
                </div>
                <div className="col-md-4">
                  <label className="form-label">Fin de garantie</label>
                  <input type="date" className="form-control" value={form.date_garantie} onChange={e => set('date_garantie', e.target.value)} />
                </div>

                {/* Description */}
                <div className="col-md-6">
                  <label className="form-label">Description</label>
                  <textarea className="form-control" rows={3} value={form.description} onChange={e => set('description', e.target.value)} />
                </div>
                <div className="col-md-6">
                  <label className="form-label">Remarque</label>
                  <textarea className="form-control" rows={3} value={form.remarque} onChange={e => set('remarque', e.target.value)} />
                </div>

                {/* Image */}
                <div className="col-md-6">
                  <label className="form-label">Image</label>
                  <input type="file" className="form-control" accept="image/*" onChange={handleImageChange} />
                  {preview && <img src={preview} alt="preview" className="img-preview mt-2" />}
                </div>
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
