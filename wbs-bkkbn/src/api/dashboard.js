import api from './axios';

export const dashboardApi = {
  getStats: () =>
    api.get('/dashboard/stats'),

  getRekapBulanan: () =>
    api.get('/dashboard/rekap-bulanan'),

  getRekapKategori: () =>
    api.get('/dashboard/rekap-kategori'),

  getRekapKota: () =>
    api.get('/dashboard/rekap-kota'),

  getPengaduanTerbaru: () =>
    api.get('/dashboard/pengaduan-terbaru'),

  getActivityLog: (params = {}) =>
    api.get('/dashboard/activity-log', { params }),
};
