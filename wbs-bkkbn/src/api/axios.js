import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

/* ── Request interceptor: otomatis sisipkan JWT token ── */
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('wbs_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

/* ── Response interceptor: handle 401 otomatis logout ── */
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;

    // Token expired / invalid → paksa logout
    if (status === 401) {
      localStorage.removeItem('wbs_token');
      localStorage.removeItem('wbs_user');
      // Redirect ke login (tanpa import router supaya ga circular)
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }

    // Ambil pesan error dari backend
    const message =
      error.response?.data?.message ||
      error.message ||
      'Terjadi kesalahan pada server';

    return Promise.reject({ ...error, message });
  }
);

export default api;
