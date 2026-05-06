import api from './axios';

export const pengaduanApi = {
  // PUBLIK
  kirim: (formData) =>
    api.post('/pengaduan', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),

  cekStatus: (nomorTiket) =>
    api.get(`/pengaduan/cek/${nomorTiket}`),

  // ADMIN
  getAll: (params = {}) =>
    api.get('/pengaduan', { params }),

  getOne: (id) =>
    api.get(`/pengaduan/${id}`),

  updateStatus: (id, payload) =>
    api.patch(`/pengaduan/${id}/status`, payload),

  updateChecklist: (id, payload) =>
    api.patch(`/pengaduan/${id}/checklist`, payload),

  hapus: (id) =>
    api.delete(`/pengaduan/${id}`),
};
