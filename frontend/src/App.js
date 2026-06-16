import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap-icons/font/bootstrap-icons.css';
import 'react-toastify/dist/ReactToastify.css';
import './assets/styles.css';

import { AuthProvider, useAuth } from './context/AuthContext';
import { NotifProvider } from './context/NotifContext';
import MainLayout from './layouts/MainLayout';

// Pages
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import MaterielsPage from './pages/MaterielsPage';
import MaterielDetailPage from './pages/MaterielDetailPage';
import SallesPage from './pages/SallesPage';
import FournisseursPage from './pages/FournisseursPage';
import UsersPage from './pages/UsersPage';
import AffectationsPage from './pages/AffectationsPage';
import ApprovisPage from './pages/ApprovisPage';
import HistoriquePage from './pages/HistoriquePage';
import NotificationsPage from './pages/NotificationsPage';
import ProfilePage from './pages/ProfilePage';
import CategoriesPage from './pages/CategoriesPage';

function PrivateRoute({ children, adminOnly = false }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="d-flex justify-content-center align-items-center vh-100"><div className="spinner-border text-primary" /></div>;
  if (!user) return <Navigate to="/login" />;
  if (adminOnly && user.role !== 'admin') return <Navigate to="/" />;
  return children;
}

function AppRoutes() {
  const { user } = useAuth();
  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to="/" /> : <LoginPage />} />
      <Route path="/" element={<PrivateRoute><NotifProvider><MainLayout /></NotifProvider></PrivateRoute>}>
        <Route index element={<DashboardPage />} />
        <Route path="materiels" element={<MaterielsPage />} />
        <Route path="materiels/:id" element={<MaterielDetailPage />} />
        <Route path="salles" element={<SallesPage />} />
        <Route path="fournisseurs" element={<FournisseursPage />} />
        <Route path="categories" element={<CategoriesPage />} />
        <Route path="affectations" element={<AffectationsPage />} />
        <Route path="approvisionnements" element={<ApprovisPage />} />
        <Route path="historique" element={<HistoriquePage />} />
        <Route path="notifications" element={<NotificationsPage />} />
        <Route path="profil" element={<ProfilePage />} />
        <Route path="utilisateurs" element={<PrivateRoute adminOnly><UsersPage /></PrivateRoute>} />
      </Route>
      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
        <ToastContainer position="top-right" autoClose={3000} hideProgressBar={false} theme="colored" />
      </AuthProvider>
    </BrowserRouter>
  );
}
