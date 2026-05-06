import api from '@/api/axios'

// ── Re-export service utama ──────────────────────────────────────────────────
export { authService }      from './authService'
export { dashboardService } from './dashboardService'
export { pengaduanService } from './pengaduanService'

// ── usersService ─────────────────────────────────────────────────────────────
export const usersService = {
  getAll:   async (params = {}) => {
    const { data } = await api.get('/users', { params })
    return { data: data.data ?? [], pagination: data.pagination ?? {} }
  },
  getOne:   async (id)      => { const { data } = await api.get(`/users/${id}`);          return data.data },
  create:   async (payload) => { const { data } = await api.post('/users', payload);       return data.data },
  update:   async (id, payload) => { const { data } = await api.put(`/users/${id}`, payload); return data.data },
  remove:   async (id)      => { const { data } = await api.delete(`/users/${id}`);       return data },
  resetPassword: async (id, password_baru) => {
    const { data } = await api.put(`/users/${id}/reset-password`, { password_baru })
    return data
  },
  updateAvatar: async (id, file) => {
    const form = new FormData()
    form.append('avatar', file)
    const { data } = await api.put(`/users/${id}/avatar`, form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    return data.data
  },
}

// ── kategoriService ──────────────────────────────────────────────────────────
export const kategoriService = {
  // Publik (hanya aktif)
  getAll:     async ()      => { const { data } = await api.get('/kategori');              return data.data ?? [] },
  // Admin (termasuk nonaktif) — pakai query aktif=0
  getAllAdmin: async ()      => { const { data } = await api.get('/kategori?aktif=0');     return data.data ?? [] },
  getOne:     async (id)    => { const { data } = await api.get(`/kategori/${id}`);       return data.data },
  create:     async (payload)     => { const { data } = await api.post('/kategori', payload);        return data.data },
  update:     async (id, payload) => { const { data } = await api.put(`/kategori/${id}`, payload);   return data.data },
  remove:     async (id)          => { const { data } = await api.delete(`/kategori/${id}`);         return data },
}

// ── heroService ──────────────────────────────────────────────────────────────
export const heroService = {
  // Publik (aktif saja)
  getAll:     async ()      => { const { data } = await api.get('/hero');                  return data.data ?? [] },
  // Admin (semua termasuk nonaktif)
  getAllAdmin: async ()      => { const { data } = await api.get('/hero/all');              return data.data ?? [] },
  create:     async (payload)     => { const { data } = await api.post('/hero', payload);        return data.data },
  update:     async (id, payload) => { const { data } = await api.put(`/hero/${id}`, payload);   return data.data },
  remove:     async (id)          => { const { data } = await api.delete(`/hero/${id}`);         return data },
}

// ── notifikasiService ────────────────────────────────────────────────────────
export const notifikasiService = {
  getAll: async (params = {}) => {
    const { data } = await api.get('/notifikasi', { params })
    // Return { data: [...], meta: { unread_count } }
    return {
      data: data.data?.notifikasi  ?? [],
      meta: { unread_count: data.data?.total_belum ?? 0 },
    }
  },
  markRead:    async (id) => { const { data } = await api.put(`/notifikasi/${id}/baca`);  return data },
  markAllRead: async ()   => { const { data } = await api.put('/notifikasi/baca-semua');   return data },
  hapus:       async (id) => { const { data } = await api.delete(`/notifikasi/${id}`);    return data },
}

// ── rekapService ─────────────────────────────────────────────────────────────
export const rekapService = {
  /**
   * Rekap per kategori
   * Backend view v_rekap_kategori tidak filter tahun,
   * tapi kita kirim param biar siap kalau backend mau support nanti.
   * Return field yang ada: { kategori, warna, total, selesai, dalam_proses, baru, ditolak }
   * Field avg_hari tidak ada di backend — kita tambahkan default 0.
   */
  perKategori: async (tahun) => {
    const params = tahun ? { tahun } : {}
    const { data } = await api.get('/dashboard/rekap-kategori', { params })
    const rows = data.data ?? []
    // Normalize: pastikan semua field yang dipakai UI ada
    return rows.map(r => ({
      kategori:    r.kategori    ?? '',
      warna:       r.warna       ?? '#4f46e5',
      total:       r.total       ?? 0,
      selesai:     r.selesai     ?? 0,
      dalam_proses: r.dalam_proses ?? 0,
      baru:        r.baru        ?? 0,
      ditolak:     r.ditolak     ?? 0,
      avg_hari:    r.avg_hari    ?? 0,   // belum ada di backend, default 0
    }))
  },

  /**
   * Rekap per kota
   * Backend return: { kota, total, selesai }
   */
  perKota: async (tahun) => {
    const params = tahun ? { tahun } : {}
    const { data } = await api.get('/dashboard/rekap-kota', { params })
    return data.data ?? []
  },

  /**
   * Rekap bulanan
   * Backend return: { bulan, masuk, selesai, dalam_proses, ditolak }
   * Alias perBulan untuk kompatibilitas dengan RekapLaporanPage
   */
  perBulan: async (tahun) => {
    const params = tahun ? { tahun } : {}
    const { data } = await api.get('/dashboard/rekap-bulanan', { params })
    const rows = data.data ?? []
    // Normalize field nama agar konsisten
    return rows.map(r => ({
      bulan:        r.bulan        ?? '',
      masuk:        r.masuk        ?? 0,
      selesai:      r.selesai      ?? 0,
      dalam_proses: r.dalam_proses ?? 0,
      ditolak:      r.ditolak      ?? 0,
    }))
  },

  // Alias lama tetap ada biar tidak breaking
  bulanan: async () => {
    const { data } = await api.get('/dashboard/rekap-bulanan')
    return data.data ?? []
  },
}

// ── pengaturanService ────────────────────────────────────────────────────────
export const pengaturanService = {
  getPublik: async ()        => { const { data } = await api.get('/pengaturan/publik'); return data.data },
  getAll:    async ()        => { const { data } = await api.get('/pengaturan');        return data.data ?? [] },
  update:    async (payload) => { const { data } = await api.put('/pengaturan', payload); return data },
}
