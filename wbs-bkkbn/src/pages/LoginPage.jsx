import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Shield, Eye, EyeOff, Mail, Lock, Sun, Moon, AlertCircle, ArrowRight, ChevronLeft } from 'lucide-react'
import { useDarkMode } from '@/hooks/useDarkMode'
import { cn } from '@/lib/utils'
import { authService } from '@/services/authService'

// ── Sesuaikan path redirect dengan struktur router kamu ──
const ROLE_REDIRECT = {
  superadmin: '/superadmin',
  admin: '/admin',
}

// ── Kredensial demo sesuai seeder backend ──
const DEMO_CREDENTIALS = {
  superadmin: { email: 'superadmin@bkkbn.go.id', password: 'superadmin123' },
  admin:      { email: 'admin@bkkbn.go.id',      password: 'admin123456'  },
}

export default function LoginPage() {
  const { isDark, toggle } = useDarkMode()
  const [email,    setEmail]    = useState('')
  const [password, setPassword] = useState('')
  const [showPass, setShowPass] = useState(false)
  const [loading,  setLoading]  = useState(false)
  const [error,    setError]    = useState('')
  const [focused,  setFocused]  = useState('')

  // ── Login handler — pakai authService.login() ──
  const handleLogin = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      // authService.login() simpan token & user ke localStorage
      // lalu return { token, user }
      const { user } = await authService.login(email, password)

      // Redirect berdasarkan role
      window.location.href = ROLE_REDIRECT[user.role] || '/admin'
    } catch (err) {
      // Ambil pesan error dari backend (sudah di-format axios interceptor)
      const msg =
        err.response?.data?.message ||
        err.message ||
        'Gagal login. Periksa koneksi dan coba lagi.'
      setError(msg)
      setLoading(false)
    }
  }

  // ── Isi form otomatis dengan akun demo ──
  const fillDemo = (role) => {
    const creds = DEMO_CREDENTIALS[role]
    if (!creds) return
    setEmail(creds.email)
    setPassword(creds.password)
    setError('')
  }

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-slate-950 transition-colors duration-300">

      {/* ── Left panel ── */}
      <motion.div
        initial={{ opacity: 0, x: -40 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
        className="hidden lg:flex lg:w-[52%] relative flex-col justify-between p-12 overflow-hidden bg-gradient-to-br from-indigo-700 via-violet-700 to-purple-800"
      >
        {/* background grid */}
        <div
          className="absolute inset-0 opacity-10 pointer-events-none"
          style={{
            backgroundImage: 'radial-gradient(circle, rgba(255,255,255,0.6) 1px, transparent 1px)',
            backgroundSize: '36px 36px',
          }}
        />
        <div className="absolute -top-32 -left-32 w-96 h-96 rounded-full bg-white/5 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-40 -right-20 w-[28rem] h-[28rem] rounded-full bg-purple-500/20 blur-3xl pointer-events-none" />

        {/* Logo */}
        <div className="relative flex items-center gap-3">
          <div className="w-10 h-10  flex items-center justify-center ">
          <img src="/logos/logobkkbn.png" alt=""  className="w-10" />
          </div>
          <div className="leading-tight">
            <div className="font-bold text-white text-sm font-display">WBS BKKBN</div>
            <div className="text-white/60 text-[11px]">Provinsi Sumatera Selatan</div>
          </div>
        </div>

        {/* Hero content */}
        <div className="relative space-y-8">
          <motion.div
            animate={{ y: [0, -10, 0] }}
            transition={{ duration: 3.5, repeat: Infinity, ease: 'easeInOut' }}
            className="w-24 h-24  bg-none flex items-center justify-center "
          >
           <img src="/logos/logobkkbn.png" alt=""  className="w-22" />
          </motion.div>

          <div>
            <h1 className="text-4xl font-bold font-display text-white leading-tight mb-4">
              Portal Admin<br />
              <span className="text-violet-200">Whistle Blowing</span><br />
              System
            </h1>
            <p className="text-white/60 text-sm leading-relaxed max-w-sm">
              Masuk untuk mengelola laporan pengaduan, verifikasi, pemeriksaan,
              dan pantau seluruh aktivitas sistem WBS BKKBN Sumsel.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {['Dashboard Real-time', 'Manajemen Pengaduan', 'Laporan & Rekap', 'Akses Berbasis Peran'].map(f => (
              <span
                key={f}
                className="px-3 py-1.5 rounded-full bg-white/10 border border-white/15 text-white/80 text-xs font-medium"
              >
                {f}
              </span>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="relative">
          <div className="flex items-center gap-2 mb-3">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-white/50 text-xs">Sistem aktif & aman</span>
          </div>
          <p className="text-white/30 text-[11px] leading-relaxed">
            Akses terbatas hanya untuk Admin dan Super Admin yang telah terdaftar.
          </p>
        </div>
      </motion.div>

      {/* ── Right panel ── */}
      <div className="flex-1 flex flex-col">

        {/* Topbar */}
        <div className="flex items-center justify-between px-6 sm:px-10 py-5">
          <a
            href="/"
            className="inline-flex items-center gap-1.5 text-sm text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors"
          >
            <ChevronLeft className="w-4 h-4" /> Kembali ke Beranda
          </a>
          <button
            onClick={toggle}
            className="w-9 h-9 rounded-lg flex items-center justify-center text-slate-500 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors"
          >
            {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
        </div>

        {/* Form area */}
        <div className="flex-1 flex items-center justify-center px-6 sm:px-10 py-8">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.15 }}
            className="w-full max-w-md"
          >
            {/* Mobile logo */}
            <div className="flex lg:hidden items-center gap-3 mb-8">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center shadow-lg">
                <Shield className="w-5 h-5 text-white" />
              </div>
              <div className="leading-tight">
                <div className="font-bold text-sm text-slate-900 dark:text-white font-display">WBS BKKBN Sumsel</div>
                <div className="text-[10px] text-slate-400">Portal Admin</div>
              </div>
            </div>

            {/* Heading */}
            <div className="mb-8">
              <h2 className="text-2xl sm:text-3xl font-bold font-display text-slate-900 dark:text-white mb-1.5">
                Selamat Datang
              </h2>
              <p className="text-slate-500 dark:text-slate-400 text-sm">
                Masuk ke akun Anda untuk mengakses dashboard
              </p>
            </div>

            {/* Form */}
            <form onSubmit={handleLogin} className="space-y-5">

              {/* Email */}
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  Alamat Email
                </label>
                <div className="relative">
                  <Mail className={cn(
                    'absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 transition-colors',
                    focused === 'email' ? 'text-indigo-500' : 'text-slate-400'
                  )} />
                  <input
                    type="email"
                    value={email}
                    onChange={e => { setEmail(e.target.value); setError('') }}
                    onFocus={() => setFocused('email')}
                    onBlur={() => setFocused('')}
                    placeholder="nama@bkkbn.go.id"
                    required
                    className={cn(
                      'w-full pl-10 pr-4 py-3 rounded-xl border text-sm bg-white dark:bg-slate-900',
                      'text-slate-900 dark:text-white placeholder:text-slate-400 outline-none transition-all duration-200',
                      focused === 'email'
                        ? 'border-indigo-500 ring-3 ring-indigo-500/15'
                        : 'border-slate-200 dark:border-slate-700',
                      error ? 'border-rose-400 ring-3 ring-rose-400/15' : ''
                    )}
                  />
                </div>
              </div>

              {/* Password */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                    Kata Sandi
                  </label>
                  <button
                    type="button"
                    className="text-xs text-indigo-600 dark:text-indigo-400 hover:underline font-medium"
                  >
                    Lupa kata sandi?
                  </button>
                </div>
                <div className="relative">
                  <Lock className={cn(
                    'absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 transition-colors',
                    focused === 'password' ? 'text-indigo-500' : 'text-slate-400'
                  )} />
                  <input
                    type={showPass ? 'text' : 'password'}
                    value={password}
                    onChange={e => { setPassword(e.target.value); setError('') }}
                    onFocus={() => setFocused('password')}
                    onBlur={() => setFocused('')}
                    placeholder="Masukkan kata sandi"
                    required
                    className={cn(
                      'w-full pl-10 pr-11 py-3 rounded-xl border text-sm bg-white dark:bg-slate-900',
                      'text-slate-900 dark:text-white placeholder:text-slate-400 outline-none transition-all duration-200',
                      focused === 'password'
                        ? 'border-indigo-500 ring-3 ring-indigo-500/15'
                        : 'border-slate-200 dark:border-slate-700',
                      error ? 'border-rose-400 ring-3 ring-rose-400/15' : ''
                    )}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass(v => !v)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
                  >
                    {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Error message */}
              <AnimatePresence>
                {error && (
                  <motion.div
                    initial={{ opacity: 0, y: -8, height: 0 }}
                    animate={{ opacity: 1, y: 0, height: 'auto' }}
                    exit={{ opacity: 0, y: -8, height: 0 }}
                    className="flex items-start gap-2.5 p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-400 text-sm"
                  >
                    <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                    <span>{error}</span>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Submit */}
              <button
                type="submit"
                disabled={loading || !email || !password}
                className="w-full flex items-center justify-center gap-2 py-3.5 px-6 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white font-semibold text-sm hover:from-indigo-700 hover:to-violet-700 transition-all shadow-lg shadow-indigo-500/25 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <>
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ duration: 0.8, repeat: Infinity, ease: 'linear' }}
                      className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full"
                    />
                    Memproses...
                  </>
                ) : (
                  <>Masuk ke Dashboard <ArrowRight className="w-4 h-4" /></>
                )}
              </button>
            </form>

            {/* Demo accounts */}
            <div className="mt-8">
              <div className="relative flex items-center gap-3 mb-4">
                <div className="flex-1 h-px bg-slate-200 dark:bg-slate-800" />
                <span className="text-xs text-slate-400 font-medium whitespace-nowrap">Akun Demo</span>
                <div className="flex-1 h-px bg-slate-200 dark:bg-slate-800" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { role: 'superadmin', label: 'Super Admin', badge: 'SA', color: 'from-violet-500 to-purple-600' },
                  { role: 'admin',      label: 'Admin',       badge: 'AD', color: 'from-indigo-500 to-blue-600'  },
                ].map(({ role, label, badge, color }) => (
                  <motion.button
                    key={role}
                    type="button"
                    whileHover={{ y: -2 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => fillDemo(role)}
                    className="flex items-center gap-3 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-indigo-300 dark:hover:border-indigo-700 hover:shadow-md transition-all text-left"
                  >
                    <div className={cn('w-8 h-8 rounded-lg bg-gradient-to-br flex items-center justify-center text-white text-xs font-bold flex-shrink-0', color)}>
                      {badge}
                    </div>
                    <div>
                      <div className="text-xs font-semibold text-slate-800 dark:text-slate-200">{label}</div>
                      <div className="text-[10px] text-slate-400">Klik untuk isi otomatis</div>
                    </div>
                  </motion.button>
                ))}
              </div>
            </div>

            <p className="mt-8 text-center text-[11px] text-slate-400 dark:text-slate-600 leading-relaxed">
              Sistem ini hanya untuk pengguna yang berwenang. Akses tidak sah dapat dikenai sanksi sesuai ketentuan yang berlaku.
            </p>
          </motion.div>
        </div>
      </div>
    </div>
  )
}
