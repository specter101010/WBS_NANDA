import api from '@/api/axios'

export const dashboardService = {
  /**
   * Statistik ringkas — return flat object
   * Field lengkap sesuai v_dashboard_stats di backend
   */
  getStats: async () => {
    const { data } = await api.get('/dashboard/stats')
    const d = data.data
    return {
      total:             d.total_pengaduan         ?? 0,
      baru:              d.total_baru              ?? 0,
      diverifikasi:      d.total_diverifikasi      ?? 0,
      dalam_pemeriksaan: d.total_dalam_pemeriksaan ?? 0,
      selesai:           d.total_selesai           ?? 0,
      ditolak:           d.total_ditolak           ?? 0,
      // rate_selesai sudah dihitung backend (ROUND)
      rate_selesai:      d.rate_selesai_persen     ?? 0,
    }
  },

  /**
   * Tren bulanan — dipakai Charts (AreaChart)
   * Backend: GET /dashboard/rekap-bulanan → array { bulan, masuk, selesai, ... }
   */
  getTrend: async () => {
    const { data } = await api.get('/dashboard/rekap-bulanan')
    return data.data ?? []
  },

  /**
   * 10 pengaduan terbaru untuk tabel dashboard
   */
  getRecent: async () => {
    const { data } = await api.get('/dashboard/pengaduan-terbaru')
    return data.data ?? []
  },

  /**
   * Activity log (superadmin)
   */
  getActivityLog: async (params = {}) => {
    const { data } = await api.get('/dashboard/activity-log', { params })
    return data.data ?? []
  },
}
