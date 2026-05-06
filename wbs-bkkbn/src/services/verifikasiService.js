import api from './api'

export const verifikasiService = {
  async get(pengaduanId) {
    const res = await api.get(`/admin/verifikasi/${pengaduanId}`)
    return res.data.data
  },

  async updateChecklist(pengaduanId, checklist) {
    const res = await api.patch(`/admin/verifikasi/${pengaduanId}/checklist`, checklist)
    return res.data.data
  },

  async updateCatatan(pengaduanId, data) {
    const res = await api.patch(`/admin/verifikasi/${pengaduanId}/catatan`, data)
    return res.data.data
  },
}
