import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';

export default function LoginPage() {
  const [form, setForm] = useState({ email: 'admin@ens.ma', password: 'password' });
  const [loading, setLoading] = useState(false);
  const [showPwd, setShowPwd] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await login(form.email, form.password);
      toast.success('Connexion réussie !');
      navigate('/');
    } catch (err) {
      const msg = err.response?.data?.message || err.response?.data?.errors?.email?.[0] || 'Erreur de connexion';
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-brand">
          <div className="logo-circle"><i className="bi bi-pc-display-horizontal" /></div>
          <h1>AtlasMat</h1>
          <p>Système de gestion de matériel</p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label className="form-label">Adresse email</label>
            <div className="input-group">
              <span className="input-group-text bg-light border-end-0"><i className="bi bi-envelope text-muted" /></span>
              <input
                type="email"
                className="form-control border-start-0"
                placeholder="email@exemple.ma"
                value={form.email}
                onChange={e => setForm({ ...form, email: e.target.value })}
                required
              />
            </div>
          </div>

          <div className="mb-4">
            <label className="form-label">Mot de passe</label>
            <div className="input-group">
              <span className="input-group-text bg-light border-end-0"><i className="bi bi-lock text-muted" /></span>
              <input
                type={showPwd ? 'text' : 'password'}
                className="form-control border-start-0 border-end-0"
                placeholder="••••••••"
                value={form.password}
                onChange={e => setForm({ ...form, password: e.target.value })}
                required
              />
              <button type="button" className="input-group-text bg-light border-start-0" onClick={() => setShowPwd(!showPwd)}>
                <i className={`bi ${showPwd ? 'bi-eye-slash' : 'bi-eye'} text-muted`} />
              </button>
            </div>
          </div>

          <button type="submit" className="btn btn-primary w-100 py-2 fw-600" disabled={loading}>
            {loading ? <><span className="spinner-border spinner-border-sm me-2" />Connexion...</> : <><i className="bi bi-box-arrow-in-right me-2" />Se connecter</>}
          </button>
        </form>

        <div className="mt-4 p-3 rounded-3" style={{ background: '#f8fafc', border: '1px solid #e9ecef' }}>
          <p className="mb-1 fw-600" style={{ fontSize: 12 }}>Comptes de démonstration :</p>
          <div style={{ fontSize: 11, color: '#6c757d' }}>
            <div>👤 admin@ens.ma / password (Admin)</div>
            <div>🔧 technicien@ens.ma / password (Technicien)</div>
            <div>👥 user@ens.ma / password (Utilisateur)</div>
          </div>
        </div>
      </div>
    </div>
  );
}
