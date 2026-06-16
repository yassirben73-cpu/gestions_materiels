import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { dashboardService } from '../services/api';
import { toast } from 'react-toastify';

const COLORS = ['#0d6efd', '#198754', '#ffc107', '#dc3545', '#6f42c1', '#0dcaf0', '#fd7e14'];

function StatCard({ icon, iconClass, value, label, to }) {
  const content = (
    <div className="stat-card h-100">
      <div className={`stat-icon ${iconClass}`}><i className={`bi ${icon}`} /></div>
      <div>
        <div className="stat-value">{value ?? '—'}</div>
        <div className="stat-label">{label}</div>
      </div>
    </div>
  );
  return to ? <Link to={to} className="text-decoration-none">{content}</Link> : content;
}

const ACTION_MAP = {
  creation: { icon: 'bi-plus-circle-fill', color: '#dcfce7', textColor: '#166534' },
  modification: { icon: 'bi-pencil-fill', color: '#dbeafe', textColor: '#1d4ed8' },
  suppression: { icon: 'bi-trash-fill', color: '#fee2e2', textColor: '#991b1b' },
  affectation: { icon: 'bi-arrow-right-circle-fill', color: '#f3e8ff', textColor: '#6b21a8' },
  retour: { icon: 'bi-arrow-left-circle-fill', color: '#fef9c3', textColor: '#854d0e' },
  connexion: { icon: 'bi-person-check-fill', color: '#cffafe', textColor: '#155e75' },
};

export default function DashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    dashboardService.get()
      .then(r => setData(r.data))
      .catch(() => toast.error('Erreur chargement dashboard'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="d-flex justify-content-center align-items-center" style={{ minHeight: 300 }}>
      <div className="spinner-border text-primary" />
    </div>
  );

  const s = data?.stats || {};

  const statutData = [
    { name: 'Disponible', value: s.materiels_disponibles || 0 },
    { name: 'Affecté', value: s.materiels_affectes || 0 },
    { name: 'En réparation', value: s.materiels_en_reparation || 0 },
    { name: 'Retiré', value: s.materiels_retires || 0 },
  ].filter(d => d.value > 0);

  return (
    <div>
      {/* Alertes */}
      {s.affectations_en_retard > 0 && (
        <div className="alert alert-danger d-flex align-items-center gap-2 mb-4 border-0 shadow-sm" style={{ borderRadius: 12 }}>
          <i className="bi bi-exclamation-triangle-fill fs-5" />
          <div><strong>{s.affectations_en_retard} affectation(s) en retard !</strong> Des matériels n'ont pas été retournés à temps.</div>
          <Link to="/affectations?statut=en_retard" className="btn btn-danger btn-sm ms-auto">Voir</Link>
        </div>
      )}
      {s.reservations_en_attente > 0 && (
        <div className="alert alert-warning d-flex align-items-center gap-2 mb-4 border-0 shadow-sm" style={{ borderRadius: 12 }}>
          <i className="bi bi-clock-fill fs-5" />
          <strong>{s.reservations_en_attente} réservation(s) en attente d'approbation.</strong>
        </div>
      )}

      {/* Stat cards row 1 */}
      <div className="row g-3 mb-4">
        {[
          { icon: 'bi-pc-display', iconClass: 'blue', value: s.total_materiels, label: 'Total matériels', to: '/materiels' },
          { icon: 'bi-check-circle-fill', iconClass: 'green', value: s.materiels_disponibles, label: 'Disponibles', to: '/materiels?statut=disponible' },
          { icon: 'bi-arrow-left-right', iconClass: 'cyan', value: s.materiels_affectes, label: 'Affectés', to: '/materiels?statut=affecte' },
          { icon: 'bi-wrench-adjustable', iconClass: 'yellow', value: s.materiels_en_reparation, label: 'En réparation', to: '/materiels?statut=en_reparation' },
          { icon: 'bi-building', iconClass: 'purple', value: s.total_salles, label: 'Salles', to: '/salles' },
          { icon: 'bi-truck', iconClass: 'red', value: s.total_fournisseurs, label: 'Fournisseurs', to: '/fournisseurs' },
        ].map((card, i) => (
          <div key={i} className="col-xl-2 col-lg-4 col-sm-6">
            <StatCard {...card} />
          </div>
        ))}
      </div>

      {/* Charts row */}
      <div className="row g-3 mb-4">
        {/* Donut statuts */}
        <div className="col-lg-4">
          <div className="card h-100">
            <div className="card-header p-3 d-flex align-items-center gap-2">
              <i className="bi bi-pie-chart text-primary" />
              Statuts matériels
            </div>
            <div className="card-body d-flex flex-column align-items-center justify-content-center p-2">
              {statutData.length > 0 ? (
                <ResponsiveContainer width="100%" height={220}>
                  <PieChart>
                    <Pie data={statutData} cx="50%" cy="50%" innerRadius={55} outerRadius={85} paddingAngle={3} dataKey="value">
                      {statutData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                    </Pie>
                    <Tooltip formatter={(v, n) => [v, n]} />
                    <Legend iconType="circle" iconSize={8} />
                  </PieChart>
                </ResponsiveContainer>
              ) : <div className="text-muted">Aucune donnée</div>}
            </div>
          </div>
        </div>

        {/* Matériels par catégorie */}
        <div className="col-lg-8">
          <div className="card h-100">
            <div className="card-header p-3 d-flex align-items-center gap-2">
              <i className="bi bi-bar-chart text-primary" />
              Matériels par catégorie
            </div>
            <div className="card-body p-2">
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={data?.materiels_by_categorie || []} barSize={32}>
                  <XAxis dataKey="nom" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
                  <Tooltip />
                  <Bar dataKey="total" fill="#0d6efd" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom row */}
      <div className="row g-3">
        {/* Activités récentes */}
        <div className="col-lg-6">
          <div className="card h-100">
            <div className="card-header p-3 d-flex align-items-center justify-content-between">
              <span><i className="bi bi-clock-history text-primary me-2" />Activités récentes</span>
              <Link to="/historique" className="btn btn-sm btn-outline-primary">Voir tout</Link>
            </div>
            <div className="card-body p-3">
              {(data?.activites_recentes || []).length === 0
                ? <div className="empty-state"><i className="bi bi-clock" /><p>Aucune activité</p></div>
                : (data.activites_recentes).map((act, i) => {
                    const cfg = ACTION_MAP[act.action] || { icon: 'bi-circle-fill', color: '#f1f5f9', textColor: '#475569' };
                    return (
                      <div key={i} className="activity-item">
                        <div className="activity-dot" style={{ background: cfg.color, color: cfg.textColor }}>
                          <i className={`bi ${cfg.icon}`} style={{ fontSize: 13 }} />
                        </div>
                        <div className="flex-1">
                          <div className="fs-13 fw-600">{act.description || `${act.action} - ${act.entite_nom}`}</div>
                          <div className="d-flex gap-2 mt-1">
                            {act.user && <span className="fs-12 text-muted">{act.user.name}</span>}
                            <span className="fs-12 text-muted">• {act.date}</span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
            </div>
          </div>
        </div>

        {/* Affectations en retard + Garanties */}
        <div className="col-lg-6">
          <div className="card mb-3">
            <div className="card-header p-3 d-flex align-items-center justify-content-between">
              <span className="text-danger"><i className="bi bi-exclamation-triangle me-2" />Retours en retard</span>
              <Link to="/affectations" className="btn btn-sm btn-outline-danger">Voir</Link>
            </div>
            <div className="card-body p-0">
              {(data?.affectations_retard || []).length === 0
                ? <div className="text-center py-3 text-muted fs-13">✅ Aucun retard</div>
                : (data.affectations_retard).slice(0, 4).map((aff, i) => (
                    <div key={i} className="d-flex align-items-center gap-3 px-3 py-2 border-bottom">
                      <i className="bi bi-pc-display text-danger fs-5" />
                      <div className="flex-1">
                        <div className="fs-13 fw-600">{aff.materiel?.nom}</div>
                        <div className="fs-12 text-muted">Retour prévu: {aff.date_retour_prevue}</div>
                      </div>
                      <span className="badge bg-danger bg-opacity-10 text-danger fs-12">En retard</span>
                    </div>
                  ))}
            </div>
          </div>

          {(data?.garanties_expirantes || []).length > 0 && (
            <div className="card">
              <div className="card-header p-3">
                <span className="text-warning"><i className="bi bi-shield-exclamation me-2" />Garanties expirant bientôt</span>
              </div>
              <div className="card-body p-0">
                {data.garanties_expirantes.slice(0, 3).map((m, i) => (
                  <div key={i} className="d-flex align-items-center gap-3 px-3 py-2 border-bottom">
                    <i className="bi bi-shield-check text-warning fs-5" />
                    <div className="flex-1">
                      <div className="fs-13 fw-600">{m.nom}</div>
                      <div className="fs-12 text-muted">Expire: {m.date_garantie}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
