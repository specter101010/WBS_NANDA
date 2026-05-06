import api from '@/api/axios'

export const pengaduanService = {
  /**
   * List semua pengaduan dengan filter & pagination
   * params: { status, prioritas, kategori_id, q, page, limit, date_from, date_to }
   */
  getAll: async (params = {}) => {
    const { data } = await api.get('/pengaduan', { params })
    return {
      data:       data.data        ?? [],
      pagination: data.pagination  ?? {},
    }
  },

  getOne: async (id) => {
    const { data } = await api.get(`/pengaduan/${id}`)
    return data.data
  },

  /**
   * Kirim laporan baru (publik, multipart/form-data)
   */
  kirim: async (formData) => {
    const { data } = await api.post('/pengaduan', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    return data.data
  },

  /**
   * Cek status via nomor tiket (publik)
   */
  cekStatus: async (nomorTiket) => {
    const { data } = await api.get(`/pengaduan/cek/${nomorTiket}`)
    return data.data
  },

  updateStatus: async (id, payload) => {
    const { data } = await api.patch(`/pengaduan/${id}/status`, payload)
    return data
  },

  updateChecklist: async (id, payload) => {
    const { data } = await api.patch(`/pengaduan/${id}/checklist`, payload)
    return data
  },

  hapus: async (id) => {
    const { data } = await api.delete(`/pengaduan/${id}`)
    return data
  },
}
