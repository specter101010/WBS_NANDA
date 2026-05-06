import { useState, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  LayoutDashboard, FileText, CheckSquare, BarChart2, Settings,
  Users, Tag, Image, Bell, Sun, Moon,
  LogOut, Shield, TrendingUp, TrendingDown,
  ChevronRight, Pencil, Trash2, Plus,
  RefreshCw, ArrowUpRight, AlertTriangle,
  CheckCircle2, Circle, Loader2, Activity,
  ChevronLeft,
  X,
} from 'lucide-react'
import {
  AreaChart, Area, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts'
import { useDarkMode } from '@/hooks/useDarkMode'
import { cn } from '@/lib/utils'

// ── Services ──
import { authService }    from '@/services/authService'
import { dashboardService } from '@/services/dashboardService'
import { pengaduanService } from '@/services/pengaduanService'
import {
  usersService,
  kategoriService,
  heroService,
  notifikasiService,
  rekapService,
} from '@/services/index'

// ── Sub-pages (tetap import seperti aslinya) ──
import SemuaPengaduanPagess from '../components/Semuapengaduanpagess'
import VerifikasiPage       from '../components/Verifikasipage.jsx'
import RekapLaporanPage     from '../components/Rekaplaporanpage .jsx'
import ProfilPage           from '../components/Profilpage.jsx'

// ─── CONFIG ──────────────────────────────────────────────────────────────────

const STATUS_CONFIG = {
  'Baru':               { dot:'bg-blue-500',    badge:'bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-800' },
  'Diverifikasi':       { dot:'bg-indigo-500',  badge:'bg-indigo-50 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 border-indigo-200 dark:border-indigo-800' },
  'Dalam Pemeriksaan':  { dot:'bg-amber-500',   badge:'bg-amber-50 dark:bg-amber-950 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800' },
  'Selesai':            { dot:'bg-emerald-500', badge:'bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800' },
  'Ditolak':            { dot:'bg-rose-500',    badge:'bg-rose-50 dark:bg-rose-950 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-800' },
}

const PRIORITAS_CONFIG = {
  'Tinggi': 'text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950',
  'Sedang': 'text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950',
  'Rendah': 'text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-800',
}

const PIE_COLORS = ['#4f46e5','#f59e0b','#06b6d4','#22c55e','#e11d48','#94a3b8']

const NAV_ITEMS = [
  { id:'dashboard',  label:'Dashboard',               icon:LayoutDashboard },
  { id:'pengaduan',  label:'Semua Pengaduan',          icon:FileText },
  { id:'verifikasi', label:'Verifikasi & Pemeriksaan', icon:CheckSquare },
  { id:'laporan',    label:'Rekap Laporan',            icon:BarChart2 },
  { id:'divider' },
  { id:'pengguna',   label:'Manajemen Pengguna',       icon:Users,    superOnly:true },
  { id:'kategori',   label:'Kategori Pengaduan',       icon:Tag,      superOnly:true },
  { id:'hero',       label:'Kelola Hero Image',        icon:Image,    superOnly:true },
  { id:'profil',     label:'Pengaturan Profil',        icon:Settings, superOnly:true },
]

// ─── SHARED HELPERS ──────────────────────────────────────────────────────────

function StatusBadge({ status }) {
  const cfg = STATUS_CONFIG[status] || STATUS_CONFIG['Baru']
  return (
    <span className={cn('inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border', cfg.badge)}>
      <span className={cn('w-1.5 h-1.5 rounded-full flex-shrink-0', cfg.dot)} />
      {status}
    </span>
  )
}

function StatCard({ icon: Icon, label, value, delta, color, bg, onClick, loading }) {
  const up = delta >= 0
  return (
    <motion.div whileHover={{ y: -3 }} onClick={onClick}
      className="relative p-5 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 cursor-pointer overflow-hidden group hover:shadow-lg transition-all duration-300">
      <div className={cn('absolute -right-4 -top-4 w-20 h-20 rounded-full opacity-10 group-hover:opacity-20 transition-opacity', bg)} />
      <div className="flex items-start justify-between mb-3">
        <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center', bg)}>
          <Icon className={cn('w-5 h-5', color)} />
        </div>
        {delta !== undefined && (
          <span className={cn('inline-flex items-center gap-0.5 text-xs font-medium', up ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-500')}>
            {up ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />} {Math.abs(delta)}%
          </span>
        )}
      </div>
      <div className="text-2xl font-bold font-display text-slate-900 dark:text-white">
        {loading
          ? <div className="w-10 h-7 bg-slate-200 dark:bg-slate-700 rounded animate-pulse" />
          : value}
      </div>
      <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{label}</div>
    </motion.div>
  )
}

function SectionCard({ title, subtitle, icon: Icon, accent = 'indigo', onClick, children }) {
  const accents = {
    indigo:  { bg:'bg-indigo-50 dark:bg-indigo-950',   icon:'text-indigo-600 dark:text-indigo-400',  btn:'from-indigo-600 to-violet-600' },
    amber:   { bg:'bg-amber-50 dark:bg-amber-950',     icon:'text-amber-600 dark:text-amber-400',    btn:'from-amber-500 to-orange-500' },
    emerald: { bg:'bg-emerald-50 dark:bg-emerald-950', icon:'text-emerald-600 dark:text-emerald-400',btn:'from-emerald-500 to-teal-500' },
  }
  const a = accents[accent]
  return (
    <motion.div whileHover={{ y: -4 }} onClick={onClick}
      className="relative p-6 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:shadow-xl transition-all duration-300 cursor-pointer overflow-hidden group">
      <div className={cn('absolute top-0 right-0 w-32 h-32 rounded-bl-[60px] opacity-10 group-hover:opacity-20 transition-opacity', a.bg)} />
      <div className={cn('w-12 h-12 rounded-2xl flex items-center justify-center mb-4', a.bg)}>
        <Icon className={cn('w-6 h-6', a.icon)} />
      </div>
      <h3 className="font-bold text-base text-slate-900 dark:text-white mb-1 font-display">{title}</h3>
      <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed mb-4">{subtitle}</p>
      {children}
      <div className={cn('inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gradient-to-r text-white text-xs font-semibold mt-2', a.btn)}>
        Buka <ArrowUpRight className="w-3 h-3" />
      </div>
    </motion.div>
  )
}

// ─── MODALS ──────────────────────────────────────────────────────────────────

function Modal({ open, onClose, title, children }) {
  if (!open) return null
  return (
    <AnimatePresence>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4"
        onClick={onClose}>
        <motion.div initial={{ scale: 0.95, y: 16 }} animate={{ scale: 1, y: 0 }}
          onClick={e => e.stopPropagation()}
          className="w-full max-w-lg bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-2xl overflow-hidden">
          <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-800">
            <h3 className="font-bold text-slate-900 dark:text-white font-display">{title}</h3>
            <button onClick={onClose} className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500">
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="px-6 py-5">{children}</div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  )
}

function ConfirmModal({ open, onClose, onConfirm, title, message, danger, loading }) {
  return (
    <Modal open={open} onClose={onClose} title={title}>
      <p className="text-sm text-slate-600 dark:text-slate-400 mb-6 leading-relaxed">{message}</p>
      <div className="flex gap-3">
        <button onClick={onClose} disabled={loading}
          className="flex-1 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-50">
          Batal
        </button>
        <button onClick={onConfirm} disabled={loading}
          className={cn('flex-1 py-2.5 rounded-xl text-sm font-semibold text-white disabled:opacity-50 flex items-center justify-center gap-2',
            danger ? 'bg-rose-600 hover:bg-rose-700' : 'bg-indigo-600 hover:bg-indigo-700')}>
          {loading ? <><Loader2 className="w-4 h-4 animate-spin" /> Proses...</> : 'Konfirmasi'}
        </button>
      </div>
    </Modal>
  )
}

// ─── SIDEBAR ─────────────────────────────────────────────────────────────────

function Sidebar({ active, onNav, collapsed, onToggleCollapse, user }) {
  const handleLogout = async () => {
    await authService.logout()
    window.location.href = '/login'
  }

  return (
    <motion.aside animate={{ width: collapsed ? 72 : 260 }} transition={{ duration: 0.25 }}
      className="fixed left-0 top-0 h-screen z-30 flex flex-col bg-slate-900 dark:bg-slate-950 border-r border-slate-800 overflow-hidden">

      <div className="flex items-center gap-3 px-4 h-16 border-b border-slate-800 flex-shrink-0">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center flex-shrink-0">
          <Shield className="w-4 h-4 text-white" />
        </div>
        <AnimatePresence>
          {!collapsed && (
            <motion.div initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -8 }} className="min-w-0">
              <div className="text-sm font-bold text-white font-display truncate">WBS BKKBN</div>
              <div className="text-[10px] text-slate-400 truncate">Sumatera Selatan</div>
            </motion.div>
          )}
        </AnimatePresence>
        <button onClick={onToggleCollapse}
          className="ml-auto w-6 h-6 rounded-md flex items-center justify-center text-slate-500 hover:text-slate-300 hover:bg-slate-800 flex-shrink-0">
          {collapsed ? <ChevronRight className="w-3.5 h-3.5" /> : <ChevronLeft className="w-3.5 h-3.5" />}
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto py-3 px-2 space-y-0.5">
        {NAV_ITEMS.map((item, i) => {
          if (item.id === 'divider') return (
            <div key={i} className="my-3">
              {!collapsed && <div className="px-3 text-[10px] font-semibold text-slate-600 uppercase tracking-wider mb-1">Super Admin</div>}
              <div className="h-px bg-slate-800" />
            </div>
          )
          const Icon = item.icon
          const isActive = active === item.id
          return (
            <motion.button key={item.id} whileHover={{ x: 2 }} onClick={() => onNav(item.id)}
              title={collapsed ? item.label : undefined}
              className={cn('w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200',
                isActive
                  ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/20'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800')}>
              <Icon className="w-4 h-4 flex-shrink-0" />
              <AnimatePresence>
                {!collapsed && (
                  <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="truncate">
                    {item.label}
                  </motion.span>
                )}
              </AnimatePresence>
              {item.superOnly && !collapsed && (
                <span className="ml-auto text-[9px] px-1.5 py-0.5 rounded-full bg-violet-500/20 text-violet-300 font-semibold flex-shrink-0">SA</span>
              )}
            </motion.button>
          )
        })}
      </nav>

      <div className="flex-shrink-0 p-3 border-t border-slate-800">
        <div className={cn('flex items-center gap-3 px-2 py-2 rounded-xl hover:bg-slate-800 cursor-pointer transition-colors', collapsed && 'justify-center')}>
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-400 to-violet-500 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
            {user?.nama?.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase() || 'SA'}
          </div>
          <AnimatePresence>
            {!collapsed && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex-1 min-w-0">
                <div className="text-xs font-semibold text-white truncate">{user?.nama || 'Admin'}</div>
                <div className="text-[10px] text-violet-400 font-medium">
                  {user?.role === 'superadmin' ? 'Super Admin' : 'Admin'}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
          {!collapsed && (
            <button onClick={handleLogout} title="Logout" className="text-slate-500 hover:text-rose-400 transition-colors">
              <LogOut className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>
    </motion.aside>
  )
}

// ─── TOPBAR ──────────────────────────────────────────────────────────────────

function Topbar({ sidebarCollapsed, isDark, onToggleDark, pageTitle }) {
  const [notifOpen,   setNotifOpen]   = useState(false)
  const [notifs,      setNotifs]      = useState([])
  const [unreadCount, setUnreadCount] = useState(0)

  useEffect(() => {
    notifikasiService.getAll({ limit: 5 })
      .then(res => {
        setNotifs(res.data)
        setUnreadCount(res.meta.unread_count)
      })
      .catch(() => {})
  }, [])

  const handleMarkAllRead = async () => {
    await notifikasiService.markAllRead().catch(() => {})
    setUnreadCount(0)
    setNotifs(prev => prev.map(n => ({ ...n, dibaca: true })))
  }

  return (
    <header className={cn(
      'fixed top-0 right-0 z-20 h-16 flex items-center justify-between px-4 sm:px-6',
      'bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl border-b border-slate-200 dark:border-slate-800 transition-all duration-300',
      sidebarCollapsed ? 'left-[72px]' : 'left-[260px]'
    )}>
      <div>
        <h1 className="text-base font-bold text-slate-900 dark:text-white font-display">{pageTitle}</h1>
        <p className="text-xs text-slate-400 hidden sm:block">
          {new Date().toLocaleDateString('id-ID', { weekday:'long', year:'numeric', month:'long', day:'numeric' })}
        </p>
      </div>

      <div className="flex items-center gap-2">
        {/* Notifikasi */}
        <div className="relative">
          <button onClick={() => setNotifOpen(v => !v)}
            className="relative w-9 h-9 rounded-xl flex items-center justify-center hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500">
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-rose-500 rounded-full ring-2 ring-white dark:ring-slate-900" />
            )}
          </button>
          <AnimatePresence>
            {notifOpen && (
              <motion.div initial={{ opacity:0, y:8, scale:0.96 }} animate={{ opacity:1, y:0, scale:1 }} exit={{ opacity:0, y:8, scale:0.96 }}
                className="absolute right-0 top-12 w-80 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-xl overflow-hidden z-50">
                <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
                  <span className="font-semibold text-sm text-slate-900 dark:text-white">Notifikasi</span>
                  {unreadCount > 0 && (
                    <button onClick={handleMarkAllRead} className="text-xs text-indigo-600 dark:text-indigo-400 font-medium hover:underline">
                      Tandai semua dibaca
                    </button>
                  )}
                </div>
                {notifs.length === 0 ? (
                  <div className="px-4 py-6 text-center text-xs text-slate-400">Belum ada notifikasi</div>
                ) : notifs.map(n => (
                  <div key={n.id}
                    className={cn('px-4 py-3 border-b border-slate-50 dark:border-slate-800 last:border-0 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer transition-colors',
                      !n.dibaca && 'bg-indigo-50/50 dark:bg-indigo-950/30')}>
                    <p className="text-xs text-slate-700 dark:text-slate-300 font-medium">{n.pesan}</p>
                    <p className="text-[10px] text-slate-400 mt-0.5">{new Date(n.created_at).toLocaleString('id-ID')}</p>
                  </div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <button onClick={onToggleDark}
          className="w-9 h-9 rounded-xl flex items-center justify-center hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500">
          {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>
      </div>
    </header>
  )
}

// ─── CHARTS ──────────────────────────────────────────────────────────────────

function Charts({ trendData, categoryStats }) {
  const CustomTooltip = ({ active, payload, label }) => {
    if (!active || !payload?.length) return null
    return (
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl p-3 shadow-xl text-xs">
        <p className="font-semibold text-slate-700 dark:text-slate-300 mb-1.5">{label}</p>
        {payload.map((p, i) => (
          <div key={i} className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full" style={{ background: p.color }} />
            <span className="text-slate-500">{p.name}:</span>
            <span className="font-semibold text-slate-700 dark:text-slate-300">{p.value}</span>
          </div>
        ))}
      </div>
    )
  }

  // Backend return: { bulan: "2026-03", masuk: 5, selesai: 2, ... }
  const chartTrend = (trendData || []).map(d => ({
    bulan:     d.bulan?.slice(5) || '',   // "2026-03" → "03"
    pengaduan: d.masuk   ?? 0,
    selesai:   d.selesai ?? 0,
  }))

  // Backend return: { kategori, total, selesai, ... }
  const pieData = (categoryStats || []).map(d => ({
    kategori: d.kategori,
    jumlah:   d.total ?? 0,
  }))

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
      {/* Area chart */}
      <div className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 p-5">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h3 className="font-bold text-slate-900 dark:text-white text-sm font-display">Tren Pengaduan</h3>
            <p className="text-xs text-slate-400 mt-0.5">{new Date().getFullYear()}</p>
          </div>
          <div className="flex items-center gap-3 text-xs">
            <span className="flex items-center gap-1.5 text-slate-500"><span className="w-3 h-0.5 bg-indigo-500 rounded inline-block" />Masuk</span>
            <span className="flex items-center gap-1.5 text-slate-500"><span className="w-3 h-0.5 bg-emerald-500 rounded inline-block" />Selesai</span>
          </div>
        </div>
        {chartTrend.length > 0 ? (
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={chartTrend} margin={{ top:5, right:5, bottom:0, left:-20 }}>
              <defs>
                <linearGradient id="gIndigo" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#4f46e5" stopOpacity={0.3} />
                  <stop offset="100%" stopColor="#4f46e5" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="gEmerald" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#10b981" stopOpacity={0.25} />
                  <stop offset="100%" stopColor="#10b981" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" strokeOpacity={0.5} />
              <XAxis dataKey="bulan" tick={{ fontSize:11, fill:'#94a3b8' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize:11, fill:'#94a3b8' }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="pengaduan" name="Masuk"  stroke="#4f46e5" strokeWidth={2} fill="url(#gIndigo)"  dot={{ r:3, fill:'#4f46e5' }} />
              <Area type="monotone" dataKey="selesai"   name="Selesai" stroke="#10b981" strokeWidth={2} fill="url(#gEmerald)" dot={{ r:3, fill:'#10b981' }} />
            </AreaChart>
          </ResponsiveContainer>
        ) : (
          <div className="h-[200px] flex items-center justify-center text-sm text-slate-400">Belum ada data tren</div>
        )}
      </div>

      {/* Pie chart */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 p-5">
        <div className="mb-4">
          <h3 className="font-bold text-slate-900 dark:text-white text-sm font-display">Per Kategori</h3>
          <p className="text-xs text-slate-400 mt-0.5">Distribusi pengaduan</p>
        </div>
        {pieData.length > 0 ? (
          <>
            <ResponsiveContainer width="100%" height={140}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" innerRadius={40} outerRadius={65} paddingAngle={3} dataKey="jumlah">
                  {pieData.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                </Pie>
                <Tooltip formatter={(v, n) => [v, n]} />
              </PieChart>
            </ResponsiveContainer>
            <div className="space-y-1.5 mt-3">
              {pieData.map((d, i) => (
                <div key={d.kategori} className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ background: PIE_COLORS[i % PIE_COLORS.length] }} />
                  <span className="text-[11px] text-slate-500 dark:text-slate-400 flex-1 truncate">{d.kategori}</span>
                  <span className="text-[11px] font-semibold text-slate-700 dark:text-slate-300">{d.jumlah}</span>
                </div>
              ))}
            </div>
          </>
        ) : (
          <div className="h-[200px] flex items-center justify-center text-sm text-slate-400">Belum ada data</div>
        )}
      </div>
    </div>
  )
}

// ─── PANEL PENGGUNA ───────────────────────────────────────────────────────────

function PanelPengguna() {
  const [users,        setUsers]        = useState([])
  const [loading,      setLoading]      = useState(true)
  const [modalOpen,    setModalOpen]    = useState(false)
  const [editUser,     setEditUser]     = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [saving,       setSaving]       = useState(false)
  const [form,         setForm]         = useState({ nama:'', email:'', password:'', role:'admin', status:'aktif' })

  const loadUsers = useCallback(async () => {
    setLoading(true)
    try {
      const res = await usersService.getAll()
      setUsers(res.data)
    } catch (e) { console.error(e) }
    finally { setLoading(false) }
  }, [])

  useEffect(() => { loadUsers() }, [loadUsers])

  const openAdd  = () => { setEditUser(null); setForm({ nama:'', email:'', password:'', role:'admin', status:'aktif' }); setModalOpen(true) }
  const openEdit = (u) => { setEditUser(u); setForm({ nama:u.nama, email:u.email, password:'', role:u.role, status:u.status }); setModalOpen(true) }

  const save = async () => {
    setSaving(true)
    try {
      if (editUser) {
        const { password, ...rest } = form
        await usersService.update(editUser.id, rest)
      } else {
        await usersService.create(form)
      }
      setModalOpen(false)
      loadUsers()
    } catch (e) {
      alert(e.response?.data?.message || 'Gagal menyimpan')
    } finally { setSaving(false) }
  }

  const confirmDelete = async () => {
    setSaving(true)
    try {
      await usersService.remove(deleteTarget.id)
      setDeleteTarget(null)
      loadUsers()
    } catch (e) {
      alert(e.response?.data?.message || 'Gagal menghapus')
    } finally { setSaving(false) }
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-bold text-slate-900 dark:text-white font-display">Manajemen Pengguna</h2>
          <p className="text-xs text-slate-400 mt-0.5">Kelola akun Admin & Super Admin</p>
        </div>
        <button onClick={openAdd}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white text-sm font-semibold shadow-md shadow-indigo-500/20">
          <Plus className="w-4 h-4" /> Tambah Pengguna
        </button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-12"><Loader2 className="w-6 h-6 animate-spin text-indigo-500" /></div>
      ) : (
        <div className="grid gap-3">
          {users.map((u, i) => (
            <motion.div key={u.id} initial={{ opacity:0, y:8 }} animate={{ opacity:1, y:0 }} transition={{ delay: i * 0.05 }}
              className="flex items-center gap-4 p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-indigo-200 dark:hover:border-indigo-800 transition-all group">
              <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center font-bold text-sm flex-shrink-0',
                u.role === 'superadmin'
                  ? 'bg-violet-100 dark:bg-violet-900 text-violet-700 dark:text-violet-300'
                  : 'bg-indigo-100 dark:bg-indigo-900 text-indigo-700 dark:text-indigo-300')}>
                {u.nama?.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-semibold text-sm text-slate-800 dark:text-slate-200 truncate">{u.nama}</div>
                <div className="text-xs text-slate-400">{u.email}</div>
              </div>
              <div className="hidden sm:flex items-center gap-2">
                <span className={cn('text-xs px-2 py-1 rounded-lg font-medium',
                  u.role === 'superadmin'
                    ? 'bg-violet-50 dark:bg-violet-950 text-violet-700 dark:text-violet-300'
                    : 'bg-indigo-50 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300')}>
                  {u.role === 'superadmin' ? 'Super Admin' : 'Admin'}
                </span>
                <span className={cn('text-xs px-2 py-1 rounded-lg font-medium',
                  u.status === 'aktif'
                    ? 'bg-emerald-50 dark:bg-emerald-950 text-emerald-700'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-500')}>
                  {u.status === 'aktif' ? 'Aktif' : 'Nonaktif'}
                </span>
              </div>
              <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <button onClick={() => openEdit(u)} className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-indigo-50 dark:hover:bg-indigo-950 text-slate-400 hover:text-indigo-500"><Pencil className="w-3.5 h-3.5" /></button>
                <button onClick={() => setDeleteTarget(u)} className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-rose-50 dark:hover:bg-rose-950 text-slate-400 hover:text-rose-500"><Trash2 className="w-3.5 h-3.5" /></button>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editUser ? 'Edit Pengguna' : 'Tambah Pengguna Baru'}>
        <div className="space-y-4">
          {[
            ['nama',     'Nama Lengkap', 'text'],
            ['email',    'Email',        'email'],
            ...(!editUser ? [['password', 'Password', 'password']] : []),
          ].map(([k, l, t]) => (
            <div key={k}>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">{l}</label>
              <input type={t} value={form[k] || ''} onChange={e => setForm(f => ({ ...f, [k]: e.target.value }))}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white outline-none focus:border-indigo-500" />
            </div>
          ))}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">Role</label>
              <select value={form.role} onChange={e => setForm(f => ({ ...f, role: e.target.value }))}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm outline-none text-slate-900 dark:text-white">
                <option value="admin">Admin</option>
                <option value="superadmin">Super Admin</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">Status</label>
              <select value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value }))}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm outline-none text-slate-900 dark:text-white">
                <option value="aktif">Aktif</option>
                <option value="nonaktif">Nonaktif</option>
              </select>
            </div>
          </div>
          <button onClick={save} disabled={saving}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white font-semibold text-sm disabled:opacity-50 flex items-center justify-center gap-2">
            {saving ? <><Loader2 className="w-4 h-4 animate-spin" /> Menyimpan...</> : editUser ? 'Simpan Perubahan' : 'Tambah Pengguna'}
          </button>
        </div>
      </Modal>

      <ConfirmModal open={!!deleteTarget} onClose={() => setDeleteTarget(null)} onConfirm={confirmDelete} loading={saving}
        title="Hapus Pengguna" message={`Hapus akun "${deleteTarget?.nama}"? Tindakan ini tidak dapat dibatalkan.`} danger />
    </div>
  )
}

// ─── PANEL KATEGORI ───────────────────────────────────────────────────────────

function PanelKategori() {
  const [items,        setItems]        = useState([])
  const [loading,      setLoading]      = useState(true)
  const [modalOpen,    setModalOpen]    = useState(false)
  const [editItem,     setEditItem]     = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [saving,       setSaving]       = useState(false)
  const [form,         setForm]         = useState({ nama:'', warna:'#4f46e5', aktif:true })

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const res = await kategoriService.getAllAdmin()
      setItems(res)
    } catch (e) { console.error(e) }
    finally { setLoading(false) }
  }, [])

  useEffect(() => { load() }, [load])

  const openAdd  = () => { setEditItem(null); setForm({ nama:'', warna:'#4f46e5', aktif:true }); setModalOpen(true) }
  const openEdit = (it) => { setEditItem(it); setForm({ nama:it.nama, warna:it.warna, aktif:it.aktif }); setModalOpen(true) }

  const save = async () => {
    setSaving(true)
    try {
      if (editItem) await kategoriService.update(editItem.id, form)
      else          await kategoriService.create(form)
      setModalOpen(false)
      load()
    } catch (e) { alert(e.response?.data?.message || 'Gagal') }
    finally { setSaving(false) }
  }

  const toggleAktif = async (it) => {
    try { await kategoriService.update(it.id, { aktif: !it.aktif }); load() }
    catch { alert('Gagal mengubah status') }
  }

  const confirmDelete = async () => {
    setSaving(true)
    try { await kategoriService.remove(deleteTarget.id); setDeleteTarget(null); load() }
    catch (e) { alert(e.response?.data?.message || 'Gagal') }
    finally { setSaving(false) }
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div><h2 className="font-bold text-slate-900 dark:text-white font-display">Kategori Pengaduan</h2></div>
        <button onClick={openAdd}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white text-sm font-semibold shadow-md shadow-indigo-500/20">
          <Plus className="w-4 h-4" /> Tambah Kategori
        </button>
      </div>

      {loading
        ? <div className="flex justify-center py-12"><Loader2 className="w-6 h-6 animate-spin text-indigo-500" /></div>
        : (
          <div className="grid sm:grid-cols-2 gap-3">
            {items.map((it, i) => (
              <motion.div key={it.id} initial={{ opacity:0, y:8 }} animate={{ opacity:1, y:0 }} transition={{ delay: i * 0.05 }}
                className="flex items-start gap-3 p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 group hover:border-indigo-200 transition-all">
                <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
                  style={{ backgroundColor: (it.warna || '#4f46e5') + '20' }}>
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: it.warna || '#4f46e5' }} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-sm text-slate-800 dark:text-slate-200 truncate">{it.nama}</span>
                    <span className={cn('text-[10px] px-1.5 py-0.5 rounded-full font-medium',
                      it.aktif ? 'bg-emerald-50 dark:bg-emerald-950 text-emerald-600' : 'bg-slate-100 dark:bg-slate-800 text-slate-400')}>
                      {it.aktif ? 'Aktif' : 'Nonaktif'}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button onClick={() => toggleAktif(it)}
                    className="w-7 h-7 rounded-lg flex items-center justify-center hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-amber-500">
                    {it.aktif ? <Circle className="w-3.5 h-3.5" /> : <CheckCircle2 className="w-3.5 h-3.5" />}
                  </button>
                  <button onClick={() => openEdit(it)} className="w-7 h-7 rounded-lg flex items-center justify-center hover:bg-indigo-50 text-slate-400 hover:text-indigo-500"><Pencil className="w-3.5 h-3.5" /></button>
                  <button onClick={() => setDeleteTarget(it)} className="w-7 h-7 rounded-lg flex items-center justify-center hover:bg-rose-50 text-slate-400 hover:text-rose-500"><Trash2 className="w-3.5 h-3.5" /></button>
                </div>
              </motion.div>
            ))}
          </div>
        )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editItem ? 'Edit Kategori' : 'Tambah Kategori'}>
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">Nama</label>
            <input value={form.nama} onChange={e => setForm(f => ({ ...f, nama: e.target.value }))}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm outline-none focus:border-indigo-500 text-slate-900 dark:text-white" />
          </div>
          <div className="flex items-center gap-3">
            <div className="flex-1">
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">Warna</label>
              <div className="flex items-center gap-3 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800">
                <input type="color" value={form.warna} onChange={e => setForm(f => ({ ...f, warna: e.target.value }))}
                  className="w-8 h-8 rounded-lg cursor-pointer border-0 bg-transparent" />
                <span className="text-sm font-mono text-slate-700 dark:text-slate-300">{form.warna}</span>
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">Status</label>
              <button onClick={() => setForm(f => ({ ...f, aktif: !f.aktif }))}
                className={cn('px-4 py-2.5 rounded-xl text-sm font-medium',
                  form.aktif ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500')}>
                {form.aktif ? 'Aktif' : 'Nonaktif'}
              </button>
            </div>
          </div>
          <button onClick={save} disabled={saving || !form.nama}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white font-semibold text-sm disabled:opacity-50">
            {saving ? 'Menyimpan...' : editItem ? 'Simpan' : 'Tambah'}
          </button>
        </div>
      </Modal>

      <ConfirmModal open={!!deleteTarget} onClose={() => setDeleteTarget(null)} onConfirm={confirmDelete} loading={saving}
        title="Hapus Kategori" message={`Hapus kategori "${deleteTarget?.nama}"?`} danger />
    </div>
  )
}

// ─── PANEL HERO IMAGE ─────────────────────────────────────────────────────────

function PanelHeroImage() {
  const [images,       setImages]       = useState([])
  const [loading,      setLoading]      = useState(true)
  const [modalOpen,    setModalOpen]    = useState(false)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [saving,       setSaving]       = useState(false)
  const [form,         setForm]         = useState({ judul:'', url:'' })

  const load = useCallback(async () => {
    setLoading(true)
    try {
      // getAllAdmin supaya tampil termasuk yang nonaktif
      const res = await heroService.getAllAdmin()
      setImages(res)
    } catch (e) { console.error(e) }
    finally { setLoading(false) }
  }, [])

  useEffect(() => { load() }, [load])

  const save = async () => {
    setSaving(true)
    try {
      await heroService.create(form)
      setForm({ judul:'', url:'' })
      setModalOpen(false)
      load()
    } catch (e) { alert(e.response?.data?.message || 'Gagal') }
    finally { setSaving(false) }
  }

  const toggleAktif = async (im) => {
    try { await heroService.update(im.id, { aktif: !im.aktif }); load() }
    catch { alert('Gagal mengubah status') }
  }

  const confirmDelete = async () => {
    setSaving(true)
    try { await heroService.remove(deleteTarget.id); setDeleteTarget(null); load() }
    catch { alert('Gagal menghapus') }
    finally { setSaving(false) }
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div><h2 className="font-bold text-slate-900 dark:text-white font-display">Kelola Hero Image</h2></div>
        <button onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white text-sm font-semibold shadow-md shadow-indigo-500/20">
          <Plus className="w-4 h-4" /> Tambah Gambar
        </button>
      </div>

      {loading
        ? <div className="flex justify-center py-12"><Loader2 className="w-6 h-6 animate-spin text-indigo-500" /></div>
        : (
          <div className="grid sm:grid-cols-3 gap-4">
            {images.map((im, i) => (
              <motion.div key={im.id} initial={{ opacity:0, y:8 }} animate={{ opacity:1, y:0 }} transition={{ delay: i * 0.05 }}
                className="rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 group hover:shadow-lg transition-all">
                <div className="relative h-32 bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <img src={im.url} alt={im.judul} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  {!im.aktif && (
                    <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                      <span className="text-xs text-white font-medium bg-black/60 px-2 py-1 rounded-full">Nonaktif</span>
                    </div>
                  )}
                </div>
                <div className="p-3">
                  <p className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2 truncate">{im.judul}</p>
                  <div className="flex items-center gap-1.5">
                    <button onClick={() => toggleAktif(im)}
                      className={cn('flex-1 py-1.5 rounded-lg text-xs font-medium',
                        im.aktif ? 'bg-amber-50 text-amber-600' : 'bg-emerald-50 text-emerald-600')}>
                      {im.aktif ? 'Nonaktifkan' : 'Aktifkan'}
                    </button>
                    <button onClick={() => setDeleteTarget(im)}
                      className="w-7 h-7 rounded-lg flex items-center justify-center hover:bg-rose-50 text-slate-400 hover:text-rose-500">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Tambah Hero Image">
        <div className="space-y-4">
          {[['judul','Judul Slide','text'], ['url','URL Gambar','url']].map(([k, l, t]) => (
            <div key={k}>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">{l}</label>
              <input type={t} value={form[k]} onChange={e => setForm(f => ({ ...f, [k]: e.target.value }))}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm outline-none focus:border-indigo-500 text-slate-900 dark:text-white" />
            </div>
          ))}
          {form.url && <img src={form.url} alt="preview" className="w-full h-28 object-cover rounded-xl border border-slate-200" onError={e => e.target.style.display = 'none'} />}
          <button onClick={save} disabled={saving || !form.judul || !form.url}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white font-semibold text-sm disabled:opacity-40">
            {saving ? 'Menambahkan...' : 'Tambah Gambar'}
          </button>
        </div>
      </Modal>

      <ConfirmModal open={!!deleteTarget} onClose={() => setDeleteTarget(null)} onConfirm={confirmDelete} loading={saving}
        title="Hapus Gambar" message={`Hapus gambar "${deleteTarget?.judul}"?`} danger />
    </div>
  )
}

// ─── MAIN PAGE ────────────────────────────────────────────────────────────────

export default function SuperAdminDashboard() {
  const { isDark, toggle } = useDarkMode()
  const [activeNav,        setActiveNav]        = useState('dashboard')
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)

  const [currentUser,      setCurrentUser]      = useState(authService.getStoredUser())
  const [stats,            setStats]            = useState(null)
  const [trendData,        setTrendData]        = useState([])
  const [categoryStats,    setCategoryStats]    = useState([])
  const [recentPengaduan,  setRecentPengaduan]  = useState([])
  const [dashLoading,      setDashLoading]      = useState(true)

  // ── Auth guard ──
  useEffect(() => {
    if (!authService.isLoggedIn()) {
      window.location.href = '/login'
      return
    }
    // Refresh data user dari backend
    authService.me()
      .then(u => setCurrentUser(u))
      .catch(() => {
        window.location.href = '/login'
      })
  }, [])

  // ── Load dashboard data ──
  const loadDashboard = useCallback(async () => {
    setDashLoading(true)
    try {
      const [statsRes, trendRes, recentRes, katRes] = await Promise.allSettled([
        dashboardService.getStats(),
        dashboardService.getTrend(),
        dashboardService.getRecent(),
        rekapService.perKategori(),
      ])

      if (statsRes.status === 'fulfilled')  setStats(statsRes.value)
      if (trendRes.status === 'fulfilled')  setTrendData(trendRes.value)
      if (recentRes.status === 'fulfilled') setRecentPengaduan(recentRes.value)
      if (katRes.status === 'fulfilled')    setCategoryStats(katRes.value)
    } catch (e) {
      console.error('Dashboard load error:', e)
    } finally {
      setDashLoading(false)
    }
  }, [])

  useEffect(() => {
    if (activeNav === 'dashboard') loadDashboard()
  }, [activeNav, loadDashboard])

  const PAGE_TITLES = {
    dashboard: 'Dashboard',  pengaduan: 'Semua Pengaduan',
    verifikasi: 'Verifikasi & Pemeriksaan', laporan: 'Rekap Laporan',
    pengguna: 'Manajemen Pengguna', kategori: 'Kategori Pengaduan',
    hero: 'Kelola Hero Image', profil: 'Pengaturan Profil',
  }

  const renderContent = () => {
    if (activeNav === 'pengguna')  return <PanelPengguna />
    if (activeNav === 'kategori')  return <PanelKategori />
    if (activeNav === 'hero')      return <PanelHeroImage />
    if (activeNav === 'pengaduan') return <SemuaPengaduanPagess />
    if (activeNav === 'verifikasi') return <VerifikasiPage />
    if (activeNav === 'laporan')   return <RekapLaporanPage />
    if (activeNav === 'profil')    return <ProfilPage />

    // ── DASHBOARD ──
    return (
      <div className="space-y-6">
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-xl font-bold font-display text-slate-900 dark:text-white">
              Selamat datang, {currentUser?.nama?.split(' ')[0] || 'Admin'} 👋
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
              Berikut ringkasan aktivitas pengaduan WBS.
            </p>
          </div>
          <button onClick={loadDashboard} disabled={dashLoading}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-50">
            <RefreshCw className={cn('w-3.5 h-3.5', dashLoading && 'animate-spin')} />
            {dashLoading ? 'Memuat...' : 'Refresh'}
          </button>
        </div>

        {/* Stat cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard icon={FileText}     label="Total Pengaduan"      value={stats?.total             ?? '-'} loading={dashLoading} color="text-indigo-600 dark:text-indigo-400" bg="bg-indigo-100 dark:bg-indigo-900" />
          <StatCard icon={AlertTriangle} label="Baru / Belum Ditangani" value={stats?.baru            ?? '-'} loading={dashLoading} color="text-amber-600 dark:text-amber-400"  bg="bg-amber-100 dark:bg-amber-900" />
          <StatCard icon={Loader2}      label="Dalam Pemeriksaan"    value={stats?.dalam_pemeriksaan ?? '-'} loading={dashLoading} color="text-violet-600 dark:text-violet-400" bg="bg-violet-100 dark:bg-violet-900" />
          <StatCard icon={CheckCircle2} label="Selesai"              value={stats?.selesai           ?? '-'} loading={dashLoading} color="text-emerald-600 dark:text-emerald-400" bg="bg-emerald-100 dark:bg-emerald-900" />
        </div>

        {/* Quick nav cards */}
        <div className="grid sm:grid-cols-3 gap-4">
          <SectionCard title="Verifikasi & Pemeriksaan" subtitle="Tinjau laporan masuk dan verifikasi berkas." icon={CheckSquare} accent="indigo" onClick={() => setActiveNav('verifikasi')}>
            <div className="flex gap-2 mb-1">
              <span className="text-xs px-2 py-1 rounded-lg bg-blue-50 dark:bg-blue-950 text-blue-600 font-medium">{stats?.baru ?? 0} Baru</span>
              <span className="text-xs px-2 py-1 rounded-lg bg-indigo-50 dark:bg-indigo-950 text-indigo-600 font-medium">{stats?.diverifikasi ?? 0} Perlu Ditinjau</span>
            </div>
          </SectionCard>
          <SectionCard title="Manajemen Status" subtitle="Perbarui status penanganan pengaduan." icon={Activity} accent="amber" onClick={() => setActiveNav('pengaduan')}>
            <div className="flex gap-2 mb-1">
              <span className="text-xs px-2 py-1 rounded-lg bg-amber-50 dark:bg-amber-950 text-amber-600 font-medium">{stats?.dalam_pemeriksaan ?? 0} Aktif</span>
            </div>
          </SectionCard>
          <SectionCard title="Rekap & Laporan" subtitle="Rekapitulasi per kategori, status, dan waktu." icon={BarChart2} accent="emerald" onClick={() => setActiveNav('laporan')}>
            <div className="flex gap-2 mb-1">
              <span className="text-xs px-2 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950 text-emerald-600 font-medium">{stats?.selesai ?? 0} Selesai</span>
            </div>
          </SectionCard>
        </div>

        {/* Charts */}
        <Charts trendData={trendData} categoryStats={categoryStats} />

        {/* Recent pengaduan */}
        {recentPengaduan.length > 0 && (
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-slate-400" />
                <span className="font-semibold text-sm text-slate-900 dark:text-white">Pengaduan Terbaru</span>
              </div>
              <button onClick={() => setActiveNav('pengaduan')} className="text-xs text-indigo-600 dark:text-indigo-400 font-medium hover:underline">
                Lihat Semua →
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30">
                    {['No. Tiket', 'Judul', 'Kategori', 'Status', 'Prioritas'].map(h => (
                      <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-slate-500 dark:text-slate-400">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {recentPengaduan.map((row, i) => (
                    <motion.tr key={row.id} initial={{ opacity:0 }} animate={{ opacity:1 }} transition={{ delay: i * 0.04 }}
                      className="border-b border-slate-50 dark:border-slate-800/50 last:border-0 hover:bg-slate-50/80 dark:hover:bg-slate-800/40">
                      <td className="px-4 py-3.5">
                        <span className="font-mono text-xs font-semibold text-indigo-600 dark:text-indigo-400">{row.nomor_tiket}</span>
                      </td>
                      <td className="px-4 py-3.5">
                        <span className="text-xs text-slate-800 dark:text-slate-200 max-w-[200px] truncate block">{row.judul}</span>
                      </td>
                      <td className="px-4 py-3.5">
                        {/* Backend /dashboard/pengaduan-terbaru return kategori_nama langsung */}
                        <span className="text-xs text-slate-600 dark:text-slate-400">{row.kategori_nama || '-'}</span>
                      </td>
                      <td className="px-4 py-3.5"><StatusBadge status={row.status} /></td>
                      <td className="px-4 py-3.5">
                        <span className={cn('text-xs font-medium px-2 py-1 rounded-lg', PRIORITAS_CONFIG[row.prioritas])}>
                          {row.prioritas}
                        </span>
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 transition-colors duration-300">
      <Sidebar
        active={activeNav}
        onNav={setActiveNav}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed(v => !v)}
        user={currentUser}
      />
      <Topbar
        sidebarCollapsed={sidebarCollapsed}
        isDark={isDark}
        onToggleDark={toggle}
        pageTitle={PAGE_TITLES[activeNav] || 'Dashboard'}
      />
      <motion.main animate={{ marginLeft: sidebarCollapsed ? 72 : 260 }} transition={{ duration: 0.25 }} className="pt-16 min-h-screen">
        <div className="p-5 sm:p-7 max-w-screen-2xl">
          <AnimatePresence mode="wait">
            <motion.div key={activeNav} initial={{ opacity:0, y:12 }} animate={{ opacity:1, y:0 }} exit={{ opacity:0, y:-8 }} transition={{ duration: 0.25 }}>
              {renderContent()}
            </motion.div>
          </AnimatePresence>
        </div>
      </motion.main>
    </div>
  )
}
