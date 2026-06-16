// ─── frontend/src/pages/ProfilePage.js ───────────────────────────────────────
import React, { useState } from 'react';
import { toast } from 'react-toastify';
import { authService } from '../services/api';
import { useAuth } from '../context/AuthContext';

// Role badge colors — same logic as StatusBadge but used inline here
const ROLE_STYLES = {
  admin:       { bg: '#f3e8ff', color: '#6b21a8', label: 'Administrateur',  icon: 'bi-shield-fill-check' },
  technicien:  { bg: '#dbeafe', color: '#1d4ed8', label: 'Technicien',      icon: 'bi-wrench-adjustable'  },
  utilisateur: { bg: '#f1f5f9', color: '#475569', label: 'Utilisateur',     icon: 'bi-person'             },
};

export default function ProfilePage() {
  const { user, loadUser } = useAuth();
  const roleStyle = ROLE_STYLES[user?.role] || ROLE_STYLES.utilisateur;

  // ── Profile info form state ───────────────────────────────────────────────
  const [infoForm, setInfoForm] = useState({
    name:      user?.name || '',
    email:     user?.email || '',
    telephone: user?.telephone || '',
  });

  // ── Password change form state ────────────────────────────────────────────
  const [pwdForm, setPwdForm] = useState({
    password: '',
    password_confirmation: '',
  });

  const [infoLoading, setInfoLoading] = useState(false);
  const [pwdLoading,  setPwdLoading]  = useState(false);
  const [infoErrors,  setInfoErrors]  = useState({});
  const [pwdErrors,   setPwdErrors]   = useState({});

  // ── Save profile info ─────────────────────────────────────────────────────
  const handleSaveInfo = async (e) => {
    e.preventDefault();
    setInfoLoading(true); setInfoErrors({});
    try {
      await authService.updateProfile(infoForm);
      await loadUser();   // Refresh user in context so sidebar name updates
      toast.success('Profil mis à jour avec succès');
    } catch (err) {
      if (err.response?.status === 422) setInfoErrors(err.response.data.errors || {});
      else toast.error(err.response?.data?.message || 'Erreur serveur');
    } finally { setInfoLoading(false); }
  };

  // ── Change password ───────────────────────────────────────────────────────
  const handleChangePwd = async (e) => {
    e.preventDefault();
    if (pwdForm.password !== pwdForm.password_confirmation) {
      setPwdErrors({ password_confirmation: ['Les mots de passe ne correspondent pas.'] });
      return;
    }
    setPwdLoading(true); setPwdErrors({});
    try {
      await authService.updateProfile({ ...infoForm, ...pwdForm });
      toast.success('Mot de passe changé avec succès');
      setPwdForm({ password: '', password_confirmation: '' });
    } catch (err) {
      if (err.response?.status === 422) setPwdErrors(err.response.data.errors || {});
      else toast.error(err.response?.data?.message || 'Erreur serveur');
    } finally { setPwdLoading(false); }
  };

  // Helper: render an inline error
  const err = (errors, k) => errors[k] ? <div className="invalid-feedback d-block">{errors[k][0]}</div> : null;

  // Initials for avatar circle
  const initials = user?.name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);

  return (
    <div className="row g-4 justify-content-center">
      <div className="col-lg-10 col-xl-8">

        {/* ── Profile header card ─────────────────────────────────────────── */}
        <div className="card mb-4 overflow-hidden">
          {/* Blue gradient banner */}
          <div style={{ height: 100, background: 'linear-gradient(135deg, #1a1f36, #0d6efd)' }} />
          <div className="card-body pt-0 pb-4 px-4">
            <div className="d-flex align-items-end gap-4 mt-n4 flex-wrap">
              {/* Large avatar */}
              <div style={{ width: 80, height: 80, borderRadius: '50%', background: '#fff', border: '4px solid #fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 28, fontWeight: 800, color: '#0d6efd', boxShadow: '0 4px 16px rgba(0,0,0,0.12)', flexShrink: 0 }}>
                {initials}
              </div>
              <div className="flex-1 pb-1">
                <h4 className="fw-800 mb-1">{user?.name}</h4>
                <div className="d-flex align-items-center gap-2 flex-wrap">
                  {/* Role badge */}
                  <span className="badge d-flex align-items-center gap-1 px-3 py-2" style={{ background: roleStyle.bg, color: roleStyle.color, fontSize: 12 }}>
                    <i className={`bi ${roleStyle.icon}`} />{roleStyle.label}
                  </span>
                  <span className="text-muted fs-13">{user?.email}</span>
                  {/* Account status indicator */}
                  {user?.actif
                    ? <span className="badge bg-success bg-opacity-10 text-success fs-12"><i className="bi bi-circle-fill me-1" style={{ fontSize: 8 }} />Compte actif</span>
                    : <span className="badge bg-danger bg-opacity-10 text-danger fs-12">Compte inactif</span>
                  }
                </div>
              </div>
              {/* Last login info */}
              {user?.last_login_at && (
                <div className="text-end text-muted fs-12">
                  <i className="bi bi-clock me-1" />
                  Dernière connexion :<br />
                  <strong>{new Date(user.last_login_at).toLocaleString('fr-FR')}</strong>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="row g-4">

          {/* ── Left: Edit profile info ──────────────────────────────────── */}
          <div className="col-md-6">
            <div className="card h-100">
              <div className="card-header p-3 fw-700">
                <i className="bi bi-person-fill me-2 text-primary" />Informations personnelles
              </div>
              <div className="card-body">
                <form onSubmit={handleSaveInfo}>
                  <div className="mb-3">
                    <label className="form-label">Nom complet *</label>
                    <input
                      className={`form-control ${infoErrors.name ? 'is-invalid' : ''}`}
                      value={infoForm.name}
                      onChange={e => setInfoForm(p => ({ ...p, name: e.target.value }))}
                      required
                    />
                    {err(infoErrors, 'name')}
                  </div>

                  <div className="mb-3">
                    <label className="form-label">Adresse email *</label>
                    <input
                      type="email"
                      className={`form-control ${infoErrors.email ? 'is-invalid' : ''}`}
                      value={infoForm.email}
                      onChange={e => setInfoForm(p => ({ ...p, email: e.target.value }))}
                      required
                    />
                    {err(infoErrors, 'email')}
                  </div>

                  <div className="mb-4">
                    <label className="form-label">Téléphone</label>
                    <input
                      className="form-control"
                      value={infoForm.telephone}
                      onChange={e => setInfoForm(p => ({ ...p, telephone: e.target.value }))}
                      placeholder="06 00 00 00 00"
                    />
                  </div>

                  <button type="submit" className="btn btn-primary w-100" disabled={infoLoading}>
                    {infoLoading ? <span className="spinner-border spinner-border-sm me-2" /> : <i className="bi bi-check2 me-2" />}
                    Enregistrer les modifications
                  </button>
                </form>
              </div>
            </div>
          </div>

          {/* ── Right: Change password ───────────────────────────────────── */}
          <div className="col-md-6">
            <div className="card h-100">
              <div className="card-header p-3 fw-700">
                <i className="bi bi-lock-fill me-2 text-warning" />Changer le mot de passe
              </div>
              <div className="card-body">
                <form onSubmit={handleChangePwd}>
                  <div className="mb-3">
                    <label className="form-label">Nouveau mot de passe *</label>
                    <input
                      type="password"
                      className={`form-control ${pwdErrors.password ? 'is-invalid' : ''}`}
                      value={pwdForm.password}
                      onChange={e => setPwdForm(p => ({ ...p, password: e.target.value }))}
                      placeholder="Minimum 6 caractères"
                      required
                    />
                    {err(pwdErrors, 'password')}
                  </div>

                  <div className="mb-4">
                    <label className="form-label">Confirmer le mot de passe *</label>
                    <input
                      type="password"
                      className={`form-control ${pwdErrors.password_confirmation ? 'is-invalid' : ''}`}
                      value={pwdForm.password_confirmation}
                      onChange={e => setPwdForm(p => ({ ...p, password_confirmation: e.target.value }))}
                      placeholder="Répéter le mot de passe"
                      required
                    />
                    {err(pwdErrors, 'password_confirmation')}
                  </div>

                  {/* Strength hint */}
                  <div className="alert alert-light border fs-12 mb-4">
                    <i className="bi bi-shield-lock me-2 text-warning" />
                    Utilisez au moins 8 caractères, incluant majuscules, minuscules et chiffres.
                  </div>

                  <button type="submit" className="btn btn-warning w-100 text-dark" disabled={pwdLoading}>
                    {pwdLoading ? <span className="spinner-border spinner-border-sm me-2" /> : <i className="bi bi-lock me-2" />}
                    Changer le mot de passe
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>

        {/* ── Account info summary card ──────────────────────────────────── */}
        <div className="card mt-4">
          <div className="card-header p-3 fw-700">
            <i className="bi bi-info-circle me-2 text-info" />Informations du compte
          </div>
          <div className="card-body">
            <div className="row g-3">
              {[
                { label: 'Identifiant',        value: `#${user?.id}`                                          },
                { label: 'Rôle',               value: roleStyle.label                                         },
                { label: 'Statut du compte',   value: user?.actif ? '✅ Actif' : '❌ Inactif'                },
                { label: 'Membre depuis',       value: user?.created_at ? new Date(user.created_at).toLocaleDateString('fr-FR') : '—' },
              ].map(({ label, value }) => (
                <div key={label} className="col-md-3 col-sm-6">
                  <div className="p-3 rounded-3" style={{ background: '#f8fafc', border: '1px solid #e9ecef' }}>
                    <div className="fs-12 text-muted mb-1">{label}</div>
                    <div className="fw-700 fs-13">{value}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
