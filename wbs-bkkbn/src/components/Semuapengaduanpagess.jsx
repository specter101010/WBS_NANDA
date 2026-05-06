import { useState, useEffect, useMemo, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  FileText, Search, Download, Eye, Trash2, Pencil,
  ChevronUp, ChevronDown, ChevronLeft, ChevronRight,
  ChevronsLeft, ChevronsRight, X, CheckCircle2, AlertCircle,
  Gift, AlertTriangle, Scale, UserX,
  DollarSign, MapPin, User, Paperclip,
  TrendingUp, TrendingDown, RefreshCw, SlidersHorizontal,
  Circle, Tag, Activity,
  Loader2, ShieldCheck, XCircle,
} from 'lucide-react'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Cell,
} from 'recharts'
import { cn } from '@/lib/utils'
import { pengaduanService } from '@/services/pengaduanService'
import { dashboardService } from '@/services/dashboardService'

// ─── CONFIG ──────────────────────────────────────────────────────────────────

const STATUS_CFG = {
  'Baru':               { dot:'bg-blue-500',    badge:'bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800' },
  'Diverifikasi':       { dot:'bg-indigo-500',  badge:'bg-indigo-50 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800' },
  'Dalam Pemeriksaan':  { dot:'bg-amber-500',   badge:'bg-amber-50 dark:bg-amber-950 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800' },
  'Selesai':            { dot:'bg-emerald-500', badge:'bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800' },
  'Ditolak':            { dot:'bg-rose-500',    badge:'bg-rose-50 dark:bg-rose-950 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800' },
}

const PRIORITAS_CFG = {
  'Tinggi': 'text-rose-600 dark:text-rose-400  bg-rose-50  dark:bg-rose-950  border border-rose-200  dark:border-rose-900',
  'Sedang': 'text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950 border border-amber-200 dark:border-amber-900',
  'Rendah': 'text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700',
}

const KATEGORI_CFG = {
  'Gratifikasi':             { color:'text-indigo-600 dark:text-indigo-400', bg:'bg-indigo-50 dark:bg-indigo-950', bar:'#4f46e5', icon:Gift },
  'Pungutan Liar':           { color:'text-amber-600 dark:text-amber-400',   bg:'bg-amber-50 dark:bg-amber-950',   bar:'#f59e0b', icon:AlertTriangle },
  'Benturan Kepentingan':    { color:'text-violet-600 dark:text-violet-400', bg:'bg-violet-50 dark:bg-violet-950', bar:'#7c3aed', icon:Scale },
  'Pelanggaran Disiplin ASN':{ color:'text-rose-600 dark:text-rose-400',     bg:'bg-rose-50 dark:bg-rose-950',     bar:'#e11d48', icon:UserX },
  'Korupsi':                 { color:'text-orange-600 dark:text-orange-400', bg:'bg-orange-50 dark:bg-orange-950', bar:'#ea580c', icon:DollarSign },
}

const STATUS_FILL = {
  'Baru':'#3b82f6', 'Diverifikasi':'#4f46e5', 'Dalam Pemeriksaan':'#f59e0b', 'Selesai':'#22c55e', 'Ditolak':'#ef4444',
}

// ─── HELPERS ─────────────────────────────────────────────────────────────────

function StatusBadge({ status }) {
  const cfg = STATUS_CFG[status] || STATUS_CFG['Baru']
  return (
    <span className={cn('inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium', cfg.badge)}>
      <span className={cn('w-1.5 h-1.5 rounded-full flex-shrink-0', cfg.dot)} />
      {status}
    </span>
  )
}

function StatMini({ icon: Icon, label, value, sub, color, bg, delta }) {
  return (
    <motion.div whileHover={{ y: -3 }}
      className="relative p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 overflow-hidden group hover:shadow-lg transition-all duration-300"
    >
      <div className={cn('absolute -right-3 -top-3 w-16 h-16 rounded-full opacity-10 group-hover:opacity-20 transition-opacity', bg)} />
      <div className="flex items-start justify-between mb-3">
        <div className={cn('w-9 h-9 rounded-xl flex items-center justify-center', bg)}>
          <Icon className={cn('w-4.5 h-4.5', color)} />
        </div>
        {delta !== undefined && (
          <span className={cn('text-xs font-semibold flex items-center gap-0.5', delta >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-500')}>
            {delta >= 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
            {Math.abs(delta)}%
          </span>
        )}
      </div>
      <div className="text-2xl font-bold font-display text-slate-900 dark:text-white">{value}</div>
      <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{label}</div>
      {sub && <div className="text-[10px] text-slate-400 dark:text-slate-500 mt-1">{sub}</div>}
    </motion.div>
  )
}

// ─── DETAIL DRAWER ────────────────────────────────────────────────────────────

function DetailDrawer({ item, onClose, onStatusChange }) {
  const kat = KATEGORI_CFG[item?.kategori_nama || item?.kategori]
  const KatIcon = kat?.icon || FileText

  return (
    <AnimatePresence>
      {item && (
        <>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm" onClick={onClose} />
          <motion.aside initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 280, damping: 30 }}
            className="fixed right-0 top-0 h-full w-full max-w-md z-50 bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-700 shadow-2xl flex flex-col overflow-hidden"
          >
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 dark:border-slate-800 flex-shrink-0">
              <div className="flex items-center gap-2">
                <div className={cn('w-8 h-8 rounded-lg flex items-center justify-center', kat?.bg)}>
                  <KatIcon className={cn('w-4 h-4', kat?.color)} />
                </div>
                <div>
                  <div className="font-bold text-sm text-slate-900 dark:text-white font-display">Detail Pengaduan</div>
                  <div className="text-[10px] font-mono text-indigo-600 dark:text-indigo-400">{item.nomor_tiket || item.nomorTiket}</div>
                </div>
              </div>
              <button onClick={onClose} className="w-8 h-8 rounded-xl flex items-center justify-center hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 transition-colors">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-5 py-5 space-y-5">
              <div className="flex items-center gap-2 flex-wrap">
                <StatusBadge status={item.status} />
                <span className={cn('inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium', PRIORITAS_CFG[item.prioritas])}>
                  {item.prioritas}
                </span>
              </div>

              <div>
                <h3 className="font-bold text-slate-900 dark:text-white leading-snug mb-1">{item.judul}</h3>
                <div className="flex items-center gap-1.5 text-xs text-slate-400">
                  <Tag className="w-3 h-3" /> {item.kategori_nama || item.kategori}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                {[
                  { icon: User,     label: 'Terlapor',    val: item.detail_laporan?.nama_terlapor || item.namaTerlapor || '-' },
                  { icon: MapPin,   label: 'Lokasi',      val: item.detail_laporan?.lokasi_kejadian || item.lokasi || '-' },
                  { icon: Activity, label: 'Kota/Kab',    val: item.detail_laporan?.kota_kabupaten?.nama || item.kotaKabupaten || '-' },
                  { icon: User,     label: 'Ditugaskan',  val: item.users?.nama || item.assignedTo || 'Belum ditugaskan' },
                ].map(({ icon: Ic, label, val }) => (
                  <div key={label} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800">
                    <div className="flex items-center gap-1.5 mb-1">
                      <Ic className="w-3 h-3 text-slate-400" />
                      <span className="text-[10px] text-slate-400 font-medium">{label}</span>
                    </div>
                    <div className="text-xs font-semibold text-slate-700 dark:text-slate-300 leading-snug">{val}</div>
                  </div>
                ))}
              </div>

              <div>
                <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2 uppercase tracking-wider">Uraian Kejadian</div>
                <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed bg-slate-50 dark:bg-slate-800 rounded-xl p-4">
                  {item.detail_laporan?.uraian_kejadian || item.deskripsi || 'Tidak ada uraian.'}
                </p>
              </div>

              {/* Bukti */}
              {(item.files?.length > 0 || item.bukti?.length > 0) && (
                <div>
                  <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2 uppercase tracking-wider">
                    Bukti ({item.files?.filter(f => f.jenis === 'bukti').length || item.bukti?.length || 0})
                  </div>
                  <div className="space-y-2">
                    {(item.files?.filter(f => f.jenis === 'bukti') || item.bukti || []).map((b, i) => (
                      <div key={i} className="flex items-center gap-3 px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700">
                        <Paperclip className="w-3.5 h-3.5 text-indigo-500 flex-shrink-0" />
                        <span className="text-xs text-slate-700 dark:text-slate-300 font-mono flex-1 truncate">{b.nama_file || b}</span>
                        <button className="text-xs text-indigo-600 dark:text-indigo-400 hover:underline font-medium">Unduh</button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Timeline */}
              {item.tracking_status?.length > 0 && (
                <div>
                  <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-3 uppercase tracking-wider">Riwayat Penanganan</div>
                  <div className="relative pl-5 space-y-4">
                    <div className="absolute left-2 top-1 bottom-1 w-px bg-slate-200 dark:bg-slate-700" />
                    {item.tracking_status.map((t, i) => (
                      <motion.div key={i} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.06 }} className="relative">
                        <div className="absolute -left-3.5 top-0.5 w-3 h-3 rounded-full border-2 border-indigo-500 bg-white dark:bg-slate-900" />
                        <div className="bg-slate-50 dark:bg-slate-800 rounded-xl p-3">
                          <div className="flex items-center justify-between mb-1">
                            <StatusBadge status={t.status_baru} />
                            <span className="text-[10px] text-slate-400">{new Date(t.created_at).toLocaleDateString('id-ID')}</span>
                          </div>
                          <p className="text-xs text-slate-700 dark:text-slate-300">{t.aksi}</p>
                          {t.users_tracking_status_diubah_olehTousers?.nama && (
                            <p className="text-[10px] text-slate-400 mt-0.5">oleh {t.users_tracking_status_diubah_olehTousers.nama}</p>
                          )}
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="flex-shrink-0 px-5 py-4 border-t border-slate-100 dark:border-slate-800 flex gap-2">
              <button onClick={() => onStatusChange?.(item)} className="flex-1 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold transition-colors flex items-center justify-center gap-2">
                <Pencil className="w-3.5 h-3.5" /> Ubah Status
              </button>
              <button onClick={onClose} className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 text-sm font-medium hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors">
                Tutup
              </button>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  )
}

// ─── CONFIRM MODAL ────────────────────────────────────────────────────────────

function ConfirmModal({ open, onClose, onConfirm, title, message, loading }) {
  if (!open) return null
  return (
    <AnimatePresence>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4" onClick={onClose}>
        <motion.div initial={{ scale: 0.95, y: 12 }} animate={{ scale: 1, y: 0 }}
          onClick={e => e.stopPropagation()}
          className="w-full max-w-sm bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-2xl p-6">
          <div className="w-12 h-12 rounded-2xl bg-rose-50 dark:bg-rose-950 flex items-center justify-center mb-4">
            <AlertCircle className="w-6 h-6 text-rose-500" />
          </div>
          <h3 className="font-bold text-slate-900 dark:text-white font-display mb-2">{title}</h3>
          <p className="text-sm text-slate-600 dark:text-slate-400 mb-6 leading-relaxed">{message}</p>
          <div className="flex gap-3">
            <button onClick={onClose} disabled={loading} className="flex-1 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors disabled:opacity-50">
              Batal
            </button>
            <button onClick={onConfirm} disabled={loading} className="flex-1 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold transition-colors disabled:opacity-50 flex items-center justify-center gap-2">
              {loading ? <><Loader2 className="w-4 h-4 animate-spin" /> Menghapus...</> : 'Hapus'}
            </button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  )
}

// ─── CHART TOOLTIP ───────────────────────────────────────────────────────────

function ChartTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl p-3 shadow-xl text-xs">
      <p className="font-semibold text-slate-700 dark:text-slate-300 mb-1.5">{label}</p>
      {payload.map((p, i) => (
        <div key={i} className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full" style={{ background: p.fill || p.color }} />
          <span className="font-semibold text-slate-800 dark:text-slate-200">{p.value} laporan</span>
        </div>
      ))}
    </div>
  )
}

// ─── MAIN COMPONENT ──────────────────────────────────────────────────────────

export default function SemuaPengaduanPagess() {
  // ── State ──
  const [data, setData]                   = useState([])
  const [meta, setMeta]                   = useState({ page: 1, limit: 8, total: 0, totalPages: 1 })
  const [stats, setStats]                 = useState(null)
  const [loading, setLoading]             = useState(true)
  const [deleteLoading, setDeleteLoading] = useState(false)
  const [search, setSearch]               = useState('')
  const [filterStatus, setFilterStatus]   = useState('')
  const [filterKat, setFilterKat]         = useState('')
  const [filterPrioritas, setFilterPrioritas] = useState('')
  const [filterKota, setFilterKota]       = useState('')
  const [sortCol, setSortCol]             = useState('created_at')
  const [sortDir, setSortDir]             = useState('desc')
  const [page, setPage]                   = useState(1)
  const [selected, setSelected]           = useState([])
  const [detailItem, setDetailItem]       = useState(null)
  const [deleteTarget, setDeleteTarget]   = useState(null)
  const [showFilters, setShowFilters]     = useState(false)

  // ── Fetch pengaduan dari API ──
  const fetchData = useCallback(async () => {
    setLoading(true)
    try {
      const params = {
        page,
        limit: 8,
        search: search || undefined,
        status: filterStatus || undefined,
        status_verif: undefined,
        kategori: filterKat || undefined,
        prioritas: filterPrioritas || undefined,
        kota: filterKota || undefined,
        sort_by: sortCol,
        sort_dir: sortDir,
      }

      const res = await pengaduanService.getAll(params)
      setData(res.data || [])
      setMeta(res.meta || { page: 1, limit: 8, total: 0, totalPages: 1 })
    } catch (err) {
      console.error('Gagal fetch pengaduan:', err)
      setData([])
    } finally {
      setLoading(false)
    }
  }, [page, search, filterStatus, filterKat, filterPrioritas, filterKota, sortCol, sortDir])

  // ── Fetch stats ──
  const fetchStats = useCallback(async () => {
    try {
      const res = await dashboardService.getStats()
      setStats(res)
    } catch (err) {
      console.error('Gagal fetch stats:', err)
    }
  }, [])

  useEffect(() => { fetchData() }, [fetchData])
  useEffect(() => { fetchStats() }, [fetchStats])

  // ── Fetch detail (with full relations) saat klik detail ──
  const handleViewDetail = async (row) => {
    try {
      const detail = await pengaduanService.getById(row.id)
      setDetailItem(detail)
    } catch (err) {
      console.error('Gagal fetch detail:', err)
      // Fallback: tampilkan data yang sudah ada di list
      setDetailItem(row)
    }
  }

  // ── Computed stats dari data API ──
  const computedStats = useMemo(() => {
    if (stats) {
      return {
        total: stats.total || 0,
        baru: stats.baru || 0,
        dalamPemeriksaan: stats.dalam_pemeriksaan || 0,
        selesai: stats.selesai || 0,
        rateSelesai: stats.rate_selesai || 0,
      }
    }
    return { total: 0, baru: 0, dalamPemeriksaan: 0, selesai: 0, rateSelesai: 0 }
  }, [stats])

  // ── Computed chart data dari data yg sedang ditampilkan ──
  const chartData = useMemo(() => {
    const byKat = {}
    const byStatus = {}
    const byKota = {}

    data.forEach(d => {
      const katNama = d.kategori_pengaduan?.nama || d.kategori || 'Lainnya'
      byKat[katNama] = (byKat[katNama] || 0) + 1
      byStatus[d.status] = (byStatus[d.status] || 0) + 1

      const kota = d.detail_laporan?.kota_kabupaten?.nama || d.detail_laporan?.kota_kabupaten_text || d.kotaKabupaten || 'Lainnya'
      byKota[kota] = (byKota[kota] || 0) + 1
    })

    const katChartData = Object.entries(byKat).map(([k, v]) => ({
      name: k, value: v, fill: KATEGORI_CFG[k]?.bar || '#94a3b8',
    }))

    const statusChartData = Object.keys(STATUS_CFG).map(s => ({
      name: s, value: byStatus[s] || 0, fill: STATUS_FILL[s],
    })).filter(d => d.value > 0)

    const topKota = Object.entries(byKota).sort((a, b) => b[1] - a[1]).slice(0, 5)

    return { byKat, katChartData, statusChartData, topKota }
  }, [data])

  // ── Sort ──
  const toggleSort = (col) => {
    if (sortCol === col) setSortDir(d => d === 'asc' ? 'desc' : 'asc')
    else { setSortCol(col); setSortDir('desc') }
    setPage(1)
  }

  // ── Select ──
  const toggleSelect = (id) => setSelected(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id])
  const toggleSelectAll = () => setSelected(prev => prev.length === data.length ? [] : data.map(d => d.id))

  // ── Delete ──
  const confirmDelete = async () => {
    if (!deleteTarget) return
    setDeleteLoading(true)
    try {
      await pengaduanService.remove(deleteTarget.id)
      setDeleteTarget(null)
      setSelected(prev => prev.filter(x => x !== deleteTarget.id))
      fetchData()
      fetchStats()
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal menghapus pengaduan')
    } finally {
      setDeleteLoading(false)
    }
  }

  const deleteSelected = async () => {
    if (!confirm(`Hapus ${selected.length} pengaduan terpilih?`)) return
    try {
      for (const id of selected) {
        await pengaduanService.remove(id)
      }
      setSelected([])
      fetchData()
      fetchStats()
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal menghapus')
    }
  }

  // ── Reset ──
  const resetFilters = () => {
    setSearch(''); setFilterStatus(''); setFilterKat('')
    setFilterPrioritas(''); setFilterKota(''); setPage(1)
  }

  // ── Sort button ──
  const SortBtn = ({ col }) => (
    <button onClick={() => toggleSort(col)} className="ml-1 inline-flex flex-col opacity-60 hover:opacity-100 transition-opacity">
      <ChevronUp className={cn('w-2.5 h-2.5 -mb-0.5', sortCol === col && sortDir === 'asc' ? 'text-indigo-500 opacity-100' : '')} />
      <ChevronDown className={cn('w-2.5 h-2.5', sortCol === col && sortDir === 'desc' ? 'text-indigo-500 opacity-100' : '')} />
    </button>
  )

  const activeFilterCount = [filterStatus, filterKat, filterPrioritas, filterKota].filter(Boolean).length

  // ── Helper: extract fields from API response (handles nested relations) ──
  const getField = (row, field) => {
    switch (field) {
      case 'nomorTiket':     return row.nomor_tiket
      case 'kategori':       return row.kategori_pengaduan?.nama || ''
      case 'namaTerlapor':   return row.detail_laporan?.nama_terlapor || ''
      case 'kotaKabupaten':  return row.detail_laporan?.kota_kabupaten?.nama || row.detail_laporan?.kota_kabupaten_text || ''
      case 'tanggalLapor':   return row.created_at ? new Date(row.created_at).toLocaleDateString('id-ID') : ''
      case 'lastUpdate':     return row.updated_at ? new Date(row.updated_at).toLocaleDateString('id-ID') : ''
      case 'assignedTo':     return row.users?.nama || ''
      case 'jumlahBukti':    return row._count?.files || 0
      default:               return row[field] || ''
    }
  }

  return (
    <div className="space-y-6">

      {/* ── PAGE HEADER ── */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold font-display text-slate-900 dark:text-white">Semua Pengaduan</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Total <span className="font-semibold text-indigo-600 dark:text-indigo-400">{meta.total}</span> laporan tercatat dalam sistem
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => { resetFilters(); fetchData(); fetchStats() }} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors">
            <RefreshCw className={cn('w-3.5 h-3.5', loading && 'animate-spin')} /> {loading ? 'Memuat...' : 'Refresh'}
          </button>
          <button className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold transition-colors shadow-md shadow-indigo-500/20">
            <Download className="w-3.5 h-3.5" /> Export Excel
          </button>
        </div>
      </div>

      {/* ── STAT CARDS ── */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        <StatMini icon={FileText}     label="Total Pengaduan"      value={computedStats.total}              color="text-indigo-600 dark:text-indigo-400"  bg="bg-indigo-100 dark:bg-indigo-900" />
        <StatMini icon={Circle}       label="Baru"                 value={computedStats.baru}               color="text-blue-600 dark:text-blue-400"      bg="bg-blue-100 dark:bg-blue-900" />
        <StatMini icon={Loader2}      label="Dalam Pemeriksaan"    value={computedStats.dalamPemeriksaan}    color="text-amber-600 dark:text-amber-400"    bg="bg-amber-100 dark:bg-amber-900" />
        <StatMini icon={CheckCircle2} label="Selesai"              value={computedStats.selesai}             color="text-emerald-600 dark:text-emerald-400" bg="bg-emerald-100 dark:bg-emerald-900" />
        <StatMini icon={Activity}     label="Tingkat Penyelesaian" value={`${computedStats.rateSelesai}%`}   color="text-violet-600 dark:text-violet-400"  bg="bg-violet-100 dark:bg-violet-900"
          sub={`${computedStats.selesai} dari ${computedStats.total} laporan`}
        />
      </div>

      {/* ── CHARTS ROW ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Bar chart kategori */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 p-5">
          <h3 className="font-bold text-sm text-slate-900 dark:text-white font-display mb-4">Pengaduan per Kategori</h3>
          {chartData.katChartData.length > 0 ? (
            <ResponsiveContainer width="100%" height={180}>
              <BarChart data={chartData.katChartData} barSize={32} margin={{ top: 0, right: 0, bottom: 0, left: -20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" strokeOpacity={0.5} vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#94a3b8' }} axisLine={false} tickLine={false}
                  tickFormatter={v => v.length > 12 ? v.slice(0, 12) + '…' : v} />
                <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} allowDecimals={false} />
                <Tooltip content={<ChartTooltip />} cursor={{ fill: 'rgba(99,102,241,0.06)', radius: 8 }} />
                <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                  {chartData.katChartData.map((entry, i) => <Cell key={i} fill={entry.fill} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[180px] flex items-center justify-center text-sm text-slate-400">
              {loading ? 'Memuat data...' : 'Belum ada data'}
            </div>
          )}

          {/* Kategori summary */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-4 pt-4 border-t border-slate-100 dark:border-slate-800">
            {Object.entries(chartData.byKat).map(([k, v]) => {
              const cfg = KATEGORI_CFG[k]
              const Icon = cfg?.icon || FileText
              return (
                <motion.button key={k} whileHover={{ scale: 1.02 }}
                  onClick={() => { setFilterKat(filterKat === k ? '' : k); setPage(1) }}
                  className={cn('flex items-center gap-2 p-2 rounded-xl transition-all text-left', filterKat === k ? 'ring-2 ring-indigo-500 ring-offset-1' : 'hover:bg-slate-50 dark:hover:bg-slate-800')}
                >
                  <div className={cn('w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0', cfg?.bg)}>
                    <Icon className={cn('w-3.5 h-3.5', cfg?.color)} />
                  </div>
                  <div>
                    <div className="text-lg font-bold font-display text-slate-900 dark:text-white leading-none">{v}</div>
                    <div className="text-[10px] text-slate-400 leading-snug mt-0.5 truncate max-w-[80px]">{k}</div>
                  </div>
                </motion.button>
              )
            })}
          </div>
        </div>

        {/* Right: status + kota */}
        <div className="flex flex-col gap-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 p-5">
            <h3 className="font-bold text-sm text-slate-900 dark:text-white font-display mb-4">Status Pengaduan</h3>
            <div className="space-y-2.5">
              {chartData.statusChartData.map(({ name, value, fill }) => {
                const pct = computedStats.total ? Math.round((value / computedStats.total) * 100) : 0
                return (
                  <motion.button key={name} whileHover={{ x: 2 }}
                    onClick={() => { setFilterStatus(filterStatus === name ? '' : name); setPage(1) }}
                    className="w-full group">
                    <div className="flex items-center justify-between mb-1">
                      <div className="flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: fill }} />
                        <span className="text-xs font-medium text-slate-700 dark:text-slate-300">{name}</span>
                      </div>
                      <span className="text-xs font-bold text-slate-700 dark:text-slate-300">{value}</span>
                    </div>
                    <div className="h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                      <motion.div initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ duration: 0.8 }}
                        className="h-full rounded-full" style={{ background: fill }} />
                    </div>
                  </motion.button>
                )
              })}
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 p-5 flex-1">
            <h3 className="font-bold text-sm text-slate-900 dark:text-white font-display mb-4">Top Lokasi</h3>
            <div className="space-y-2">
              {chartData.topKota.map(([kota, count], i) => (
                <motion.button key={kota} whileHover={{ x: 2 }}
                  onClick={() => { setFilterKota(filterKota === kota ? '' : kota); setPage(1) }}
                  className="w-full flex items-center gap-3 text-left group">
                  <span className="w-5 h-5 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-[10px] font-bold text-slate-500 flex-shrink-0">{i + 1}</span>
                  <span className="text-xs text-slate-600 dark:text-slate-400 flex-1 truncate group-hover:text-slate-900 dark:group-hover:text-white transition-colors">{kota}</span>
                  <span className="text-xs font-bold text-slate-700 dark:text-slate-300">{count}</span>
                </motion.button>
              ))}
              {chartData.topKota.length === 0 && <p className="text-xs text-slate-400">{loading ? 'Memuat...' : 'Belum ada data'}</p>}
            </div>
          </div>
        </div>
      </div>

      {/* ── TABLE ── */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 overflow-hidden">
        {/* Toolbar */}
        <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800 space-y-3">
          <div className="flex items-center gap-3 flex-wrap">
            <div className="flex items-center gap-2 px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex-1 min-w-[200px] max-w-xs">
              <Search className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
              <input value={search} onChange={e => { setSearch(e.target.value); setPage(1) }} placeholder="Cari tiket, judul, terlapor..."
                className="bg-transparent text-sm text-slate-700 dark:text-slate-300 placeholder:text-slate-400 outline-none w-full" />
              {search && <button onClick={() => { setSearch(''); setPage(1) }}><X className="w-3.5 h-3.5 text-slate-400 hover:text-slate-600" /></button>}
            </div>
            <div className="flex items-center gap-2 ml-auto">
              <button onClick={() => setShowFilters(v => !v)}
                className={cn('inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl text-xs font-medium border transition-all',
                  showFilters || activeFilterCount > 0 ? 'bg-indigo-50 dark:bg-indigo-950 border-indigo-300 dark:border-indigo-700 text-indigo-600' : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400')}>
                <SlidersHorizontal className="w-3.5 h-3.5" /> Filter
                {activeFilterCount > 0 && <span className="w-4 h-4 rounded-full bg-indigo-600 text-white text-[9px] font-bold flex items-center justify-center">{activeFilterCount}</span>}
              </button>
              {selected.length > 0 && (
                <motion.button initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} onClick={deleteSelected}
                  className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl bg-rose-50 dark:bg-rose-950 border border-rose-200 text-rose-600 text-xs font-medium">
                  <Trash2 className="w-3.5 h-3.5" /> Hapus {selected.length}
                </motion.button>
              )}
            </div>
          </div>

          {/* Filters */}
          <AnimatePresence>
            {showFilters && (
              <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="flex flex-wrap gap-2 pt-1">
                {[
                  { label: 'Status', val: filterStatus, set: setFilterStatus, opts: Object.keys(STATUS_CFG) },
                  { label: 'Kategori', val: filterKat, set: setFilterKat, opts: Object.keys(KATEGORI_CFG) },
                  { label: 'Prioritas', val: filterPrioritas, set: setFilterPrioritas, opts: ['Tinggi', 'Sedang', 'Rendah'] },
                ].map(({ label, val, set, opts }) => (
                  <select key={label} value={val} onChange={e => { set(e.target.value); setPage(1) }}
                    className={cn('px-3 py-2 rounded-xl text-xs outline-none cursor-pointer border',
                      val ? 'bg-indigo-50 dark:bg-indigo-950 border-indigo-300 text-indigo-700' : 'bg-slate-50 dark:bg-slate-800 border-slate-200 text-slate-600')}>
                    <option value="">Semua {label}</option>
                    {opts.map(o => <option key={o}>{o}</option>)}
                  </select>
                ))}
                {activeFilterCount > 0 && (
                  <button onClick={resetFilters} className="px-3 py-2 rounded-xl text-xs font-medium text-rose-600 bg-rose-50 border border-rose-200 inline-flex items-center gap-1">
                    <X className="w-3 h-3" /> Reset
                  </button>
                )}
              </motion.div>
            )}
          </AnimatePresence>

          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-500">{loading ? 'Memuat...' : `Menampilkan ${data.length} dari ${meta.total} pengaduan`}</span>
            {selected.length > 0 && <span className="text-xs text-indigo-600 font-medium">{selected.length} dipilih</span>}
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50/70 dark:bg-slate-800/40 border-b border-slate-100 dark:border-slate-800">
                <th className="w-10 px-4 py-3">
                  <input type="checkbox" className="rounded accent-indigo-600 cursor-pointer"
                    checked={data.length > 0 && selected.length === data.length} onChange={toggleSelectAll} />
                </th>
                {[
                  { col: 'nomor_tiket',  label: 'No. Tiket',    w: 'w-36' },
                  { col: 'judul',        label: 'Pengaduan',    w: 'min-w-[180px]' },
                  { col: null,           label: 'Kategori',     w: 'w-44' },
                  { col: null,           label: 'Kota/Kab',     w: 'w-32' },
                  { col: 'created_at',   label: 'Tgl Lapor',    w: 'w-28' },
                  { col: 'status',       label: 'Status',       w: 'w-40' },
                  { col: 'prioritas',    label: 'Prioritas',    w: 'w-24' },
                  { col: null,           label: 'Ditugaskan',   w: 'w-36' },
                ].map(({ col, label, w }) => (
                  <th key={label} className={cn('px-4 py-3 text-left text-xs font-semibold text-slate-500 dark:text-slate-400 whitespace-nowrap select-none', w)}>
                    <span className="flex items-center">{label}{col && <SortBtn col={col} />}</span>
                  </th>
                ))}
                <th className="px-4 py-3 text-right text-xs font-semibold text-slate-500 w-20">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={10} className="py-16 text-center">
                  <Loader2 className="w-6 h-6 animate-spin text-indigo-500 mx-auto mb-2" />
                  <p className="text-sm text-slate-400">Memuat data pengaduan...</p>
                </td></tr>
              ) : data.length === 0 ? (
                <tr><td colSpan={10} className="py-16 text-center">
                  <div className="flex flex-col items-center gap-2">
                    <Search className="w-8 h-8 text-slate-300 mb-1" />
                    <p className="text-sm font-medium text-slate-600 dark:text-slate-400">Tidak ada pengaduan ditemukan</p>
                    <button onClick={resetFilters} className="mt-2 text-xs text-indigo-600 hover:underline font-medium">Reset semua filter</button>
                  </div>
                </td></tr>
              ) : (
                <AnimatePresence mode="wait">
                  {data.map((row, i) => {
                    const katNama = getField(row, 'kategori')
                    const katCfg = KATEGORI_CFG[katNama]
                    const KatIcon = katCfg?.icon || FileText
                    const isSelected = selected.includes(row.id)

                    return (
                      <motion.tr key={row.id} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}
                        className={cn('border-b border-slate-50 dark:border-slate-800/50 last:border-0 transition-colors group',
                          isSelected ? 'bg-indigo-50/60 dark:bg-indigo-950/30' : 'hover:bg-slate-50/80 dark:hover:bg-slate-800/30')}>
                        <td className="px-4 py-3.5">
                          <input type="checkbox" className="rounded accent-indigo-600 cursor-pointer" checked={isSelected} onChange={() => toggleSelect(row.id)} />
                        </td>
                        <td className="px-4 py-3.5">
                          <button onClick={() => handleViewDetail(row)} className="font-mono text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline whitespace-nowrap">
                            {row.nomor_tiket}
                          </button>
                          {row._count?.files > 0 && (
                            <div className="flex items-center gap-1 mt-0.5">
                              <Paperclip className="w-2.5 h-2.5 text-slate-300" />
                              <span className="text-[10px] text-slate-400">{row._count.files} file</span>
                            </div>
                          )}
                        </td>
                        <td className="px-4 py-3.5">
                          <div className="font-medium text-xs text-slate-800 dark:text-slate-200 max-w-[180px] truncate">{row.judul}</div>
                          <div className="text-[10px] text-slate-400 mt-0.5 flex items-center gap-1">
                            <User className="w-2.5 h-2.5" />
                            <span className="truncate max-w-[160px]">{getField(row, 'namaTerlapor')}</span>
                          </div>
                        </td>
                        <td className="px-4 py-3.5">
                          <div className={cn('inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium', katCfg?.bg, katCfg?.color)}>
                            <KatIcon className="w-3 h-3 flex-shrink-0" />
                            <span className="truncate max-w-[100px]">{katNama}</span>
                          </div>
                        </td>
                        <td className="px-4 py-3.5">
                          <div className="flex items-center gap-1 text-xs text-slate-500">
                            <MapPin className="w-3 h-3 flex-shrink-0" />
                            {getField(row, 'kotaKabupaten') || '-'}
                          </div>
                        </td>
                        <td className="px-4 py-3.5">
                          <div className="text-xs text-slate-500">{getField(row, 'tanggalLapor')}</div>
                          <div className="text-[10px] text-slate-400 mt-0.5">upd: {getField(row, 'lastUpdate')}</div>
                        </td>
                        <td className="px-4 py-3.5"><StatusBadge status={row.status} /></td>
                        <td className="px-4 py-3.5">
                          <span className={cn('inline-flex items-center px-2 py-1 rounded-lg text-xs font-medium', PRIORITAS_CFG[row.prioritas])}>
                            {row.prioritas}
                          </span>
                        </td>
                        <td className="px-4 py-3.5">
                          {getField(row, 'assignedTo')
                            ? <span className="text-xs text-slate-600 dark:text-slate-400">{getField(row, 'assignedTo')}</span>
                            : <span className="text-xs text-slate-300 italic">Belum ditugaskan</span>}
                        </td>
                        <td className="px-4 py-3.5">
                          <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button onClick={() => handleViewDetail(row)} title="Detail"
                              className="w-7 h-7 rounded-lg flex items-center justify-center hover:bg-indigo-50 dark:hover:bg-indigo-950 text-slate-400 hover:text-indigo-600 transition-colors">
                              <Eye className="w-3.5 h-3.5" />
                            </button>
                            <button onClick={() => setDeleteTarget(row)} title="Hapus"
                              className="w-7 h-7 rounded-lg flex items-center justify-center hover:bg-rose-50 dark:hover:bg-rose-950 text-slate-400 hover:text-rose-500 transition-colors">
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </motion.tr>
                    )
                  })}
                </AnimatePresence>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {meta.totalPages > 1 && (
          <div className="px-5 py-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2 flex-wrap">
            <span className="text-xs text-slate-400">Halaman {meta.page} dari {meta.totalPages} • {meta.total} data</span>
            <div className="flex items-center gap-1">
              <button onClick={() => setPage(1)} disabled={page === 1} className="w-7 h-7 rounded-lg flex items-center justify-center hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30 text-slate-500"><ChevronsLeft className="w-3.5 h-3.5" /></button>
              <button onClick={() => setPage(p => Math.max(p - 1, 1))} disabled={page === 1} className="w-7 h-7 rounded-lg flex items-center justify-center hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30 text-slate-500"><ChevronLeft className="w-3.5 h-3.5" /></button>
              {Array.from({ length: meta.totalPages }, (_, i) => i + 1)
                .filter(p => Math.abs(p - page) <= 1 || p === 1 || p === meta.totalPages)
                .map((p, i, arr) => (
                  <span key={p} className="flex items-center">
                    {i > 0 && arr[i - 1] !== p - 1 && <span className="text-xs text-slate-400 px-0.5">…</span>}
                    <button onClick={() => setPage(p)} className={cn('w-7 h-7 rounded-lg text-xs font-medium transition-colors',
                      p === page ? 'bg-indigo-600 text-white shadow-sm' : 'hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600')}>
                      {p}
                    </button>
                  </span>
                ))}
              <button onClick={() => setPage(p => Math.min(p + 1, meta.totalPages))} disabled={page === meta.totalPages} className="w-7 h-7 rounded-lg flex items-center justify-center hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30 text-slate-500"><ChevronRight className="w-3.5 h-3.5" /></button>
              <button onClick={() => setPage(meta.totalPages)} disabled={page === meta.totalPages} className="w-7 h-7 rounded-lg flex items-center justify-center hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30 text-slate-500"><ChevronsRight className="w-3.5 h-3.5" /></button>
            </div>
          </div>
        )}
      </div>

      {/* ── DETAIL DRAWER ── */}
      <DetailDrawer item={detailItem} onClose={() => setDetailItem(null)} />

      {/* ── DELETE CONFIRM ── */}
      <ConfirmModal
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        loading={deleteLoading}
        title="Hapus Pengaduan"
        message={`Hapus laporan "${deleteTarget?.nomor_tiket} — ${deleteTarget?.judul}"? Data yang dihapus tidak dapat dipulihkan.`}
      />
    </div>
  )
}