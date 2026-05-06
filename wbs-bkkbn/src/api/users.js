import api from './axios';

export const usersApi = {
  getAll: (params = {}) =>
    api.get('/users', { params }),

  getOne: (id) =>
    api.get(`/users/${id}`),

  create: (payload) =>
    api.post('/users', payload),

  update: (id, payload) =>
    api.put(`/users/${id}`, payload),

  updateAvatar: (id, file) => {
    const form = new FormData();
    form.append('avatar', file);
    return api.put(`/users/${id}/avatar`, form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },

  resetPassword: (id, password_baru) =>
    api.put(`/users/${id}/reset-password`, { password_baru }),

  hapus: (id) =>
    api.delete(`/users/${id}`),

  getNotifPrefs: (id) =>
    api.get(`/users/${id}/notif-preferences`),

  updateNotifPrefs: (id, payload) =>
    api.put(`/users/${id}/notif-preferences`, payload),
};
