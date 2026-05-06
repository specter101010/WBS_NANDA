import api from '@/api/axios'

/**
 * authService — dipanggil langsung dari LoginPage
 * Menyimpan token & user ke localStorage setelah login berhasil
 */
export const authService = {
  /**
   * Login ke backend
   * @returns {{ token: string, user: object }}
   */
  login: async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password })
    const { token, user } = data.data

    // Simpan ke localStorage agar axios interceptor bisa pakai
    localStorage.setItem('wbs_token', token)
    localStorage.setItem('wbs_user', JSON.stringify(user))

    return { token, user }
  },

  /**
   * Logout — hapus sesi di backend & bersihkan localStorage
   */
  logout: async () => {
    try {
      await api.post('/auth/logout')
    } catch {
      // Tetap logout meski request gagal
    } finally {
      localStorage.removeItem('wbs_token')
      localStorage.removeItem('wbs_user')
    }
  },

  /**
   * Ambil data user yang sedang login
   */
  me: async () => {
    const { data } = await api.get('/auth/me')
    return data.data
  },

  /**
   * Ganti password
   */
  changePassword: async (password_lama, password_baru) => {
    const { data } = await api.put('/auth/change-password', { password_lama, password_baru })
    return data
  },

  /**
   * Ambil user dari localStorage (tanpa request ke server)
   * @returns {object|null}
   */
  getStoredUser: () => {
    try {
      return JSON.parse(localStorage.getItem('wbs_user')) || null
    } catch {
      return null
    }
  },

  /**
   * Cek apakah user sudah login (ada token di localStorage)
   */
  isLoggedIn: () => !!localStorage.getItem('wbs_token'),

  /**
   * Ambil token yang tersimpan
   */
  getToken: () => localStorage.getItem('wbs_token'),
}
