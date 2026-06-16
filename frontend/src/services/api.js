import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
});

// Inject token on every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Handle 401 globally
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// ─── Auth ────────────────────────────────────────────────────────────────────
export const authService = {
  login: (data) => api.post('/login', data),
  logout: () => api.post('/logout'),
  me: () => api.get('/me'),
  updateProfile: (data) => api.put('/profile', data),
};

// ─── Dashboard ───────────────────────────────────────────────────────────────
export const dashboardService = {
  get: () => api.get('/dashboard'),
};

// ─── Matériels ───────────────────────────────────────────────────────────────
export const materielService = {
  getAll: (params) => api.get('/materiels', { params }),
  getOne: (id) => api.get(`/materiels/${id}`),
  create: (data) => api.post('/materiels', data, { headers: { 'Content-Type': 'multipart/form-data' } }),
  update: (id, data) => api.post(`/materiels/${id}?_method=PUT`, data, { headers: { 'Content-Type': 'multipart/form-data' } }),
  delete: (id) => api.delete(`/materiels/${id}`),
  exportPdf: () => api.get('/materiels/export/pdf', { responseType: 'blob' }),
  exportExcel: () => api.get('/materiels/export/excel', { responseType: 'blob' }),
};

// ─── Salles ──────────────────────────────────────────────────────────────────
export const salleService = {
  getAll: (params) => api.get('/salles', { params }),
  getOne: (id) => api.get(`/salles/${id}`),
  create: (data) => api.post('/salles', data),
  update: (id, data) => api.put(`/salles/${id}`, data),
  delete: (id) => api.delete(`/salles/${id}`),
};

// ─── Fournisseurs ─────────────────────────────────────────────────────────────
export const fournisseurService = {
  getAll: (params) => api.get('/fournisseurs', { params }),
  getOne: (id) => api.get(`/fournisseurs/${id}`),
  create: (data) => api.post('/fournisseurs', data),
  update: (id, data) => api.put(`/fournisseurs/${id}`, data),
  delete: (id) => api.delete(`/fournisseurs/${id}`),
};

// ─── Utilisateurs ─────────────────────────────────────────────────────────────
export const userService = {
  getAll: (params) => api.get('/users', { params }),
  getOne: (id) => api.get(`/users/${id}`),
  create: (data) => api.post('/users', data),
  update: (id, data) => api.put(`/users/${id}`, data),
  delete: (id) => api.delete(`/users/${id}`),
  toggleActif: (id) => api.patch(`/users/${id}/toggle-actif`),
};

// ─── Catégories ───────────────────────────────────────────────────────────────
export const categorieService = {
  getAll: () => api.get('/categories'),
  create: (data) => api.post('/categories', data),
  update: (id, data) => api.put(`/categories/${id}`, data),
  delete: (id) => api.delete(`/categories/${id}`),
};

// ─── Affectations ─────────────────────────────────────────────────────────────
export const affectationService = {
  getAll: (params) => api.get('/affectations', { params }),
  getOne: (id) => api.get(`/affectations/${id}`),
  create: (data) => api.post('/affectations', data),
  retour: (id, data) => api.post(`/affectations/${id}/retour`, data),
  delete: (id) => api.delete(`/affectations/${id}`),
};

// ─── Approvisionnements ───────────────────────────────────────────────────────
export const approvisionnementService = {
  getAll: (params) => api.get('/approvisionnements', { params }),
  getOne: (id) => api.get(`/approvisionnements/${id}`),
  create: (data) => api.post('/approvisionnements', data),
  update: (id, data) => api.put(`/approvisionnements/${id}`, data),
  delete: (id) => api.delete(`/approvisionnements/${id}`),
};

// ─── Notifications ────────────────────────────────────────────────────────────
export const notificationService = {
  getAll: (params) => api.get('/notifications', { params }),
  count: () => api.get('/notifications/count'),
  marquerLue: (id) => api.patch(`/notifications/${id}/lue`),
  marquerToutesLues: () => api.post('/notifications/marquer-toutes-lues'),
  delete: (id) => api.delete(`/notifications/${id}`),
};

// ─── Historique ───────────────────────────────────────────────────────────────
export const historiqueService = {
  getAll: (params) => api.get('/historiques', { params }),
};

export default api;
