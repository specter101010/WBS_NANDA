import api from './axios';

export const kategoriApi = {
  getAll: (params = {}) => api.get('/kategori', { params }),
  getOne: (id)          => api.get(`/kategori/${id}`),
  create: (payload)     => api.post('/kategori', payload),
  update: (id, payload) => api.put(`/kategori/${id}`, payload),
  hapus:  (id)          => api.delete(`/kategori/${id}`),
};

export const kotaApi = {
  getAll: ()        => api.get('/kota'),
  create: (payload) => api.post('/kota', payload),
  hapus:  (id)      => api.delete(`/kota/${id}`),
};

export const heroApi = {
  getAll:      ()            => api.get('/hero'),
  getAllAdmin:  ()            => api.get('/hero/all'),
  create:      (payload)     => api.post('/hero', payload),
  update:      (id, payload) => api.put(`/hero/${id}`, payload),
  hapus:       (id)          => api.delete(`/hero/${id}`),
};

export const pengaturanApi = {
  getPublik: ()        => api.get('/pengaturan/publik'),
  getAll:    ()        => api.get('/pengaturan'),
  update:    (payload) => api.put('/pengaturan', payload),
};

export const notifikasiApi = {
  getAll:      (params = {}) => api.get('/notifikasi', { params }),
  markRead:    (id)          => api.put(`/notifikasi/${id}/baca`),
  markAllRead: ()            => api.put('/notifikasi/baca-semua'),
  hapus:       (id)          => api.delete(`/notifikasi/${id}`),
};
