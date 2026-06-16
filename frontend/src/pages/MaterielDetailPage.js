import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { materielService } from '../services/api';
import { StatusBadge, LoadingSpinner } from '../components/common';
import { toast } from 'react-toastify';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

const API_BASE = process.env.REACT_APP_API_URL?.replace('/api', '') || 'http://localhost:8000';

export default function MaterielDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [materiel, setMateriel] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    materielService.getOne(id)
      .then(r => setMateriel(r.data))
      .catch(() => { toast.error('Matériel introuvable'); navigate('/materiels'); })
      .finally(() => setLoading(false));
  }, [id, navigate]);

  if (loading) return <LoadingSpinner />;
  if (!materiel) return null;

  const fmt = (d) => d ? format(new Date(d), 'dd MMMM yyyy', { locale: fr }) : '—';

  return (
    <div>
      <div className="d-flex align-items-center gap-2 mb-4">
        <button className="btn btn-sm btn-light" onClick={() => navigate(-1)}><i className="bi bi-arrow-left" /></button>
        <div>
          <h4 className="mb-0 fw-700">{materiel.nom}</h4>
          <div className="text-muted fs-13">Réf: <code>{materiel.reference}</code></div>
        </div>
        <div className="ms-auto d-flex gap-2">
          <StatusBadge status={materiel.etat} />
          <StatusBadge status={materiel.statut} />
        </div>
      </div>

      <div className="row g-3">
        {/* Info principale */}
        <div className="col-lg-4">
          <div className="card h-100">
            <div className="card-body text-center p-4">
              {materiel.image_url
                ? <img src={materiel.image_url} alt={materiel.nom} className="rounded-3 mb-3" style={{ maxWidth: '100%', maxHeight: 300, objectFit: 'cover' }} />
                : <div className="d-flex align-items-center justify-content-center mb-3" style={{ height: 140, background: '#f0f4f8', borderRadius: 12 }}>
                    <i className="bi bi-pc-display" style={{ fontSize: 56, color: '#cbd5e1' }} />
                  </div>
              }
              <h5 className="fw-700">{materiel.nom}</h5>
              <div className="d-flex justify-content-center gap-2 mb-3">
                <StatusBadge status={materiel.etat} />
                <StatusBadge status={materiel.statut} />
              </div>
              <div className="row g-2 text-start">
                {[
                  { label: 'Quantité totale', value: materiel.quantite },
                  { label: 'Quantité disponible', value: <span className={materiel.quantite_disponible === 0 ? 'text-danger fw-700' : 'text-success fw-700'}>{materiel.quantite_disponible}</span> },
                  { label: 'Prix d\'achat', value: materiel.prix_achat ? `${parseFloat(materiel.prix_achat).toLocaleString()} MAD` : '—' },
                ].map(({ label, value }) => (
                  <div key={label} className="col-6">
                    <div className="p-2 rounded-2" style={{ background: '#f8fafc' }}>
                      <div className="fs-12 text-muted">{label}</div>
                      <div className="fw-700">{value}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Détails */}
        <div className="col-lg-8">
          <div className="card mb-3">
            <div className="card-header p-3 fw-700"><i className="bi bi-info-circle me-2 text-primary" />Informations détaillées</div>
            <div className="card-body">
              <div className="row g-3">
                {[
                  { label: 'Numéro de série', value: materiel.numero_serie || '—' },
                  { label: 'Catégorie', value: materiel.categorie?.nom || '—' },
                  { label: 'Salle', value: materiel.salle?.nom || '—' },
                  { label: 'Fournisseur', value: materiel.fournisseur?.nom || '—' },
                  { label: 'Date d\'achat', value: fmt(materiel.date_achat) },
                  { label: 'Fin de garantie', value: materiel.date_garantie ? <span className={new Date(materiel.date_garantie) < new Date() ? 'text-danger' : 'text-success'}>{fmt(materiel.date_garantie)}</span> : '—' },
                ].map(({ label, value }) => (
                  <div key={label} className="col-md-6">
                    <div className="fs-12 text-muted mb-1">{label}</div>
                    <div className="fw-600 fs-13">{value}</div>
                  </div>
                ))}
                {materiel.description && <div className="col-12"><div className="fs-12 text-muted mb-1">Description</div><div className="fs-13">{materiel.description}</div></div>}
                {materiel.remarque && <div className="col-12"><div className="fs-12 text-muted mb-1">Remarque</div><div className="fs-13 text-warning-emphasis">{materiel.remarque}</div></div>}
              </div>
            </div>
          </div>

          {/* Historique des affectations */}
          <div className="card">
            <div className="card-header p-3 d-flex justify-content-between align-items-center">
              <span className="fw-700"><i className="bi bi-arrow-left-right me-2 text-primary" />Affectations</span>
              <Link to={`/affectations?materiel_id=${materiel.id}`} className="btn btn-sm btn-outline-primary">Voir tout</Link>
            </div>
            <div className="card-body p-0">
              {(!materiel.affectations || materiel.affectations.length === 0)
                ? <div className="text-center py-4 text-muted fs-13">Aucune affectation enregistrée</div>
                : materiel.affectations.slice(0, 5).map(aff => (
                    <div key={aff.id} className="d-flex align-items-center gap-3 px-3 py-2 border-bottom">
                      <div><StatusBadge status={aff.statut} /></div>
                      <div className="flex-1">
                        <div className="fs-13 fw-600">{aff.beneficiaire?.name || 'Non assigné'}</div>
                        <div className="fs-12 text-muted">Du {fmt(aff.date_affectation)} {aff.date_retour_prevue ? `au ${fmt(aff.date_retour_prevue)}` : ''}</div>
                      </div>
                      <div className="fs-12 text-muted">Qté: {aff.quantite}</div>
                    </div>
                  ))
              }
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
