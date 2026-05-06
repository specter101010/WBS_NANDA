import api from './axios';

export const authApi = {
  login: (email, password) =>
    api.post('/auth/login', { email, password }),

  logout: () =>
    api.post('/auth/logout'),

  me: () =>
    api.get('/auth/me'),

  changePassword: (password_lama, password_baru) =>
    api.put('/auth/change-password', { password_lama, password_baru }),

  getSessions: () =>
    api.get('/auth/sessions'),

  revokeSession: (sessionId) =>
    api.delete(`/auth/sessions/${sessionId}`),
};
