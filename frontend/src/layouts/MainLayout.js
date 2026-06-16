import React, { useState } from 'react';
import { Outlet, NavLink, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useNotif } from '../context/NotifContext';
import { toast } from 'react-toastify';

const NAV_ITEMS = [
  { label: 'Tableau de bord', icon: 'bi-grid-1x2-fill', path: '/', exact: true, section: 'PRINCIPAL' },
  { label: 'Matériels', icon: 'bi-pc-display', path: '/materiels', section: 'GESTION' },
  { label: 'Affectations', icon: 'bi-arrow-left-right', path: '/affectations' },
  { label: 'Approvisionnements', icon: 'bi-box-seam', path: '/approvisionnements' },
  { label: 'Salles', icon: 'bi-building', path: '/salles', section: 'RÉFÉRENTIELS' },
  { label: 'Fournisseurs', icon: 'bi-truck', path: '/fournisseurs' },
  { label: 'Catégories', icon: 'bi-tags', path: '/categories' },
  { label: 'Utilisateurs', icon: 'bi-people', path: '/utilisateurs', adminOnly: true, section: 'ADMINISTRATION' },
  { label: 'Historique', icon: 'bi-clock-history', path: '/historique' },
  { label: 'Notifications', icon: 'bi-bell', path: '/notifications', showBadge: true },
];

export default function MainLayout() {
  const { user, logout, isAdmin } = useAuth();
  const { count } = useNotif();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    toast.success('Déconnecté avec succès');
    navigate('/login');
  };

  const isActive = (path, exact) => exact ? location.pathname === path : location.pathname.startsWith(path);

  const visibleItems = NAV_ITEMS.filter(item => !item.adminOnly || isAdmin());

  const getInitials = (name) => name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);

  const getPageTitle = () => {
    const item = NAV_ITEMS.find(i => isActive(i.path, i.exact));
    return item?.label || 'Gestion Matériel';
  };

  let lastSection = '';

  return (
    <div className="app-layout">
      {/* Overlay mobile */}
      {sidebarOpen && <div className="position-fixed top-0 start-0 w-100 h-100 bg-dark bg-opacity-50" style={{ zIndex: 999 }} onClick={() => setSidebarOpen(false)} />}

      {/* Sidebar */}
      <nav className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-brand">
          <div className="brand-icon"><i className="bi bi-pc-display-horizontal" /></div>
          <div>
            <div className="brand-text">AtlasMat</div>
            <div className="brand-sub">Gestion de Matériel</div>
          </div>
        </div>

        <div className="sidebar-nav">
          {visibleItems.map((item, idx) => {
            const showSection = item.section && item.section !== lastSection;
            if (showSection) lastSection = item.section;
            return (
              <React.Fragment key={idx}>
                {showSection && <div className="sidebar-section-label">{item.section}</div>}
                <NavLink
                  to={item.path}
                  className={({ isActive: navActive }) => `sidebar-link ${(item.exact ? location.pathname === item.path : location.pathname.startsWith(item.path) && item.path !== '/') ? 'active' : ''}`}
                  onClick={() => setSidebarOpen(false)}
                >
                  <i className={`bi ${item.icon}`} />
                  {item.label}
                  {item.showBadge && count > 0 && <span className="badge bg-danger ms-auto">{count > 99 ? '99+' : count}</span>}
                </NavLink>
              </React.Fragment>
            );
          })}
        </div>

        <div className="sidebar-footer">
          <div className="sidebar-user">
            <div className="avatar">{getInitials(user?.name)}</div>
            <div className="user-info flex-1">
              <div className="name">{user?.name}</div>
              <div className="role">{user?.role}</div>
            </div>
            <button className="btn btn-sm text-white opacity-50 p-1" onClick={handleLogout} title="Déconnexion">
              <i className="bi bi-box-arrow-right fs-5" />
            </button>
          </div>
        </div>
      </nav>

      {/* Main */}
      <div className="main-content">
        <header className="topbar">
          <button className="btn btn-sm d-lg-none me-2" onClick={() => setSidebarOpen(!sidebarOpen)}>
            <i className="bi bi-list fs-4" />
          </button>
          <div className="topbar-title">{getPageTitle()}</div>

          <div className="d-flex align-items-center gap-2">
            <NavLink to="/notifications" className="btn btn-light btn-sm notif-btn position-relative">
              <i className="bi bi-bell fs-5" />
              {count > 0 && <span className="notif-badge">{count > 99 ? '99+' : count}</span>}
            </NavLink>
            <NavLink to="/profil" className="btn btn-light btn-sm" title="Mon profil">
              <i className="bi bi-person-circle fs-5" />
            </NavLink>
            <button className="btn btn-light btn-sm" onClick={handleLogout} title="Déconnexion">
              <i className="bi bi-box-arrow-right fs-5" />
            </button>
          </div>
        </header>

        <main className="page-content fade-in">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
