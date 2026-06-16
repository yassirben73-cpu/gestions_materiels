import React, { useState, useEffect, useCallback } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { materielService, categorieService, salleService, fournisseurService } from '../services/api';
import { Pagination, SearchBar, StatusBadge, ConfirmModal, LoadingSpinner, EmptyState, PageHeader } from '../components/common';
import { useAuth } from '../context/AuthContext';
import MaterielModal from '../components/materiel/MaterielModal';

const API_BASE = process.env.REACT_APP_API_URL?.replace('/api', '') || 'http://localhost:8000';

export default function MaterielsPage() {
  const { canManage } = useAuth();
  const [searchParams] = useSearchParams();

  const [materiels, setMateriels] = useState([]);
  const [meta, setMeta] = useState(null);
  const [loading, setLoading] = useState(true);
  const [categories, setCategories] = useState([]);
  const [salles, setSalles] = useState([]);
  const [fournisseurs, setFournisseurs] = useState([]);

  const [filters, setFilters] = useState({
    search: '',
    categorie_id: '',
    salle_id: '',
    fournisseur_id: '',
    etat: searchParams.get('etat') || '',
    statut: searchParams.get('statut') || '',
    page: 1,
    per_page: 15,
  });

  const [showModal, setShowModal] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [deleteItem, setDeleteItem] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [exporting, setExporting] = useState(false);

  const fetchMateriels = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await materielService.getAll(filters);
      setMateriels(data.data);
      setMeta(data);
    } catch { toast.error('Erreur lors du chargement'); }
    finally { setLoading(false); }
  }, [filters]);

  useEffect(() => { fetchMateriels(); }, [fetchMateriels]);

  useEffect(() => {
    Promise.all([categorieService.getAll(), salleService.getAll({ per_page: 100 }), fournisseurService.getAll({ per_page: 100 })])
      .then(([cats, salles, fours]) => {
        setCategories(cats.data);
        setSalles(salles.data.data);
        setFournisseurs(fours.data.data);
      }).catch(() => {});
  }, []);

  const setFilter = (key, val) => setFilters(prev => ({ ...prev, [key]: val, page: 1 }));

  const handleDelete = async () => {
    setDeleteLoading(true);
    try {
      await materielService.delete(deleteItem.id);
      toast.success('Matériel supprimé');
      setDeleteItem(null);
      fetchMateriels();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Erreur suppression');
    } finally { setDeleteLoading(false); }
  };

  const handleExport = async (type) => {
    setExporting(true);
    try {
      const res = type === 'pdf' ? await materielService.exportPdf() : await materielService.exportExcel();
      const blob = res.data instanceof Blob ? res.data : new Blob([res.data]);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `materiels.${type === 'pdf' ? 'pdf' : 'xlsx'}`;
      a.style.display = 'none';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      toast.success(`Export ${type.toUpperCase()} téléchargé`);
    } catch (err) {
      console.error('Export error', err);
      toast.error('Erreur export');
    } finally { setExporting(false); }
  };

  return (
    <>
      <PageHeader
        title="Gestion des matériels"
        subtitle={meta ? `${meta.total} matériel(s) au total` : ''}
        actions={
          <>
            <div className="dropdown">
              <button className="btn btn-outline-secondary btn-sm dropdown-toggle" data-bs-toggle="dropdown" disabled={exporting}>
                <i className="bi bi-download me-1" />Export
              </button>
              <ul className="dropdown-menu">
                <li><button className="dropdown-item" onClick={() => handleExport('pdf')}><i className="bi bi-file-pdf me-2 text-danger" />PDF</button></li>
                <li><button className="dropdown-item" onClick={() => handleExport('excel')}><i className="bi bi-file-excel me-2 text-success" />Excel</button></li>
              </ul>
            </div>
            {canManage() && (
              <button className="btn btn-primary btn-sm" onClick={() => { setEditItem(null); setShowModal(true); }}>
                <i className="bi bi-plus-lg me-1" />Ajouter
              </button>
            )}
          </>
        }
      />

      {/* Filtres */}
      <div className="card mb-3 p-3">
        <div className="row g-2 align-items-end">
          <div className="col-lg-3 col-md-6">
            <SearchBar value={filters.search} onChange={v => setFilter('search', v)} placeholder="Nom, référence..." />
          </div>
          <div className="col-lg-2 col-md-6">
            <select className="form-select form-select-sm" value={filters.categorie_id} onChange={e => setFilter('categorie_id', e.target.value)}>
              <option value="">Toutes catégories</option>
              {categories.map(c => <option key={c.id} value={c.id}>{c.nom}</option>)}
            </select>
          </div>
          <div className="col-lg-2 col-md-6">
            <select className="form-select form-select-sm" value={filters.salle_id} onChange={e => setFilter('salle_id', e.target.value)}>
              <option value="">Toutes salles</option>
              {salles.map(s => <option key={s.id} value={s.id}>{s.nom}</option>)}
            </select>
          </div>
          <div className="col-lg-2 col-md-6">
            <select className="form-select form-select-sm" value={filters.statut} onChange={e => setFilter('statut', e.target.value)}>
              <option value="">Tous statuts</option>
              {['disponible', 'affecte', 'en_reparation', 'retire'].map(s => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
            </select>
          </div>
          <div className="col-lg-2 col-md-6">
            <select className="form-select form-select-sm" value={filters.etat} onChange={e => setFilter('etat', e.target.value)}>
              <option value="">Tous états</option>
              {['neuf', 'bon', 'moyen', 'mauvais', 'hors_service'].map(e => <option key={e} value={e}>{e.replace('_', ' ')}</option>)}
            </select>
          </div>
          <div className="col-lg-1">
            <button className="btn btn-outline-secondary btn-sm w-100" onClick={() => setFilters(f => ({ ...f, search: '', categorie_id: '', salle_id: '', statut: '', etat: '', page: 1 }))}>
              <i className="bi bi-x-lg" />
            </button>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="card">
        <div className="table-responsive">
          {loading ? <LoadingSpinner /> : (
            <table className="table-modern w-100">
              <thead>
                <tr>
                  <th>Matériel</th>
                  <th>Référence</th>
                  <th>Catégorie</th>
                  <th>Salle</th>
                  <th>État</th>
                  <th>Statut</th>
                  <th>Qté dispo</th>
                  <th>Fournisseur</th>
                  <th style={{ width: 120 }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {materiels.length === 0 ? (
                  <tr><td colSpan={9}><EmptyState icon="bi-pc-display" text="Aucun matériel trouvé" action={canManage() && <button className="btn btn-primary btn-sm mt-2" onClick={() => { setEditItem(null); setShowModal(true); }}>Ajouter un matériel</button>} /></td></tr>
                ) : materiels.map(m => (
                  <tr key={m.id}>
                    <td>
                      <div className="d-flex align-items-center gap-2">
                        {m.image_url
                          ? <img src={m.image_url} alt={m.nom} className="img-preview" style={{ width: 40, height: 40, objectFit: 'cover', borderRadius: 4 }} />
                          : <div className="stat-icon blue" style={{ width: 40, height: 40, borderRadius: 8, fontSize: 15 }}><i className="bi bi-pc-display" /></div>
                        }
                        <div>
                          <Link to={`/materiels/${m.id}`} className="fw-600 text-dark text-decoration-none hover-primary">{m.nom}</Link>
                          {m.numero_serie && <div className="fs-12 text-muted">S/N: {m.numero_serie}</div>}
                        </div>
                      </div>
                    </td>
                    <td><code className="fs-12">{m.reference}</code></td>
                    <td><span className="badge bg-light text-dark border">{m.categorie?.nom || '—'}</span></td>
                    <td className="fs-13">{m.salle?.nom || <span className="text-muted">—</span>}</td>
                    <td><StatusBadge status={m.etat} /></td>
                    <td><StatusBadge status={m.statut} /></td>
                    <td>
                      <span className={`fw-700 ${m.quantite_disponible === 0 ? 'text-danger' : 'text-success'}`}>
                        {m.quantite_disponible}
                      </span>
                      <span className="text-muted"> / {m.quantite}</span>
                    </td>
                    <td className="fs-13">{m.fournisseur?.nom || <span className="text-muted">—</span>}</td>
                    <td>
                      <div className="d-flex gap-1">
                        <Link to={`/materiels/${m.id}`} className="btn btn-sm btn-outline-info" title="Détail">
                          <i className="bi bi-eye" />
                        </Link>
                        {canManage() && (
                          <>
                            <button className="btn btn-sm btn-outline-primary" onClick={() => { setEditItem(m); setShowModal(true); }} title="Modifier">
                              <i className="bi bi-pencil" />
                            </button>
                            <button className="btn btn-sm btn-outline-danger" onClick={() => setDeleteItem(m)} title="Supprimer">
                              <i className="bi bi-trash" />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
        <div className="p-3">
          <Pagination meta={meta} onPageChange={p => setFilters(f => ({ ...f, page: p }))} />
        </div>
      </div>

      {showModal && (
        <MaterielModal
          item={editItem}
          categories={categories}
          salles={salles}
          fournisseurs={fournisseurs}
          onClose={() => setShowModal(false)}
          onSaved={() => { setShowModal(false); fetchMateriels(); }}
        />
      )}

      <ConfirmModal
        show={!!deleteItem}
        title="Supprimer le matériel"
        message={<>Voulez-vous vraiment supprimer <strong>{deleteItem?.nom}</strong> ? Cette action est irréversible.</>}
        onConfirm={handleDelete}
        onCancel={() => setDeleteItem(null)}
        loading={deleteLoading}
      />
    </>
  );
}
