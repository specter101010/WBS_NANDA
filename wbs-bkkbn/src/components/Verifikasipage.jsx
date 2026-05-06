import { useState, useEffect, useMemo, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  ShieldCheck, Search, ChevronDown, ChevronUp,
  ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight,
  Eye, CheckCircle2, XCircle, Clock, AlertCircle, User,
  MapPin, Calendar, Paperclip, FileText, Tag, Hash,
  X, Square, Loader2,
  AlertTriangle, Pencil, RefreshCw,
  ClipboardCheck, Activity, SlidersHorizontal,
  Download, CircleHelp,
  BadgeCheck, Ban, ArrowRight,
  Info,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { pengaduanService } from '@/services/pengaduanService'
import { verifikasiService } from '@/services/verifikasiService'
import { dashboardService } from '@/services/dashboardService'

// ─── CONFIG ──────────────────────────────────────────────────────────────────

const STATUS_CFG = {
  'Baru':               { dot: 'bg-blue-500',    badge: 'bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800' },
  'Diverifikasi':       { dot: 'bg-indigo-500',  badge: 'bg-indigo-50 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800' },
  'Dalam Pemeriksaan':  { dot: 'bg-amber-500',   badge: 'bg-amber-50 dark:bg-amber-950 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800' },
  'Selesai':            { dot: 'bg-emerald-500', badge: 'bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800' },
  'Ditolak':            { dot: 'bg-rose-500',    badge: 'bg-rose-50 dark:bg-rose-950 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800' },
}

const VERIF_CFG = {
  unverified: { label: 'Belum Diverifikasi', color: 'text-slate-500 dark:text-slate-400', bg: 'bg-slate-100 dark:bg-slate-800', icon: CircleHelp },
  pending:    { label: 'Verifikasi Sebagian', color: 'text-amber-600 dark:text-amber-400', bg: 'bg-amber-50 dark:bg-amber-950',  icon: Clock },
  verified:   { label: 'Terverifikasi',       color: 'text-emerald-600 dark:text-emerald-400', bg: 'bg-emerald-50 dark:bg-emerald-950', icon: BadgeCheck },
  rejected:   { label: 'Ditolak',             color: 'text-rose-600 dark:text-rose-400', bg: 'bg-rose-50 dark:bg-rose-950',   icon: Ban },
}

const PRIORITAS_CFG = {
  'Tinggi': 'text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950 border border-rose-200 dark:border-rose-900',
  'Sedang': 'text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950 border border-amber-200 dark:border-amber-900',
  'Rendah': 'text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700',
}

const KATEGORI_COLOR = {
  'Gratifikasi':             'text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950',
  'Pungutan Liar':           'text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950',
  'Benturan Kepentingan':    'text-violet-600 dark:text-violet-400 bg-violet-50 dark:bg-violet-950',
  'Pelanggaran Disiplin ASN':'text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950',
}

const STATUS_NEXT = {
  'Baru': 'Diverifikasi',
  'Diverifikasi': 'Dalam Pemeriksaan',
  'Dalam Pemeriksaan': 'Selesai',
}

const CHECKLIST_LABELS = {
  kelengkapan_data:    'Kelengkapan data laporan',
  keabsahan_identitas: 'Keabsahan identitas pelapor (KTP valid)',
  relevansi_kategori:  'Relevansi kategori pelanggaran',
  bukti_cukup:         'Bukti pendukung mencukupi',
  bukan_duplikat:      'Bukan laporan duplikat',
}

const FILE_ICON = { image: '🖼', document: '📄', audio: '🔊', video: '🎬' }

// ─── HELPERS ─────────────────────────────────────────────────────────────────

function StatusBadge({ status }) {
  const cfg = STATUS_CFG[status] || STATUS_CFG['Baru']
  return (
    <span className={cn('inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium', cfg.badge)}>
      <span className={cn('w-1.5 h-1.5 rounded-full flex-shrink-0', cfg.dot)} />{status}
    </span>
  )
}

function VerifBadge({ v }) {
  const cfg = VERIF_CFG[v] || VERIF_CFG.unverified
  const Icon = cfg.icon
  return (
    <span className={cn('inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium', cfg.bg, cfg.color)}>
      <Icon className="w-3 h-3 flex-shrink-0" />{cfg.label}
    </span>
  )
}

function ChecklistProgress({ checklist }) {
  if (!checklist) return <span className="text-xs text-slate-400">—</span>
  const keys = Object.keys(CHECKLIST_LABELS)
  const checked = keys.filter(k => checklist[k]).length
  const total = keys.length
  const pct = Math.round((checked / total) * 100)
  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
        <motion.div initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ duration: 0.6 }}
          className={cn('h-full rounded-full', pct === 100 ? 'bg-emerald-500' : pct >= 60 ? 'bg-amber-500' : 'bg-slate-400')} />
      </div>
      <span className="text-[10px] font-semibold text-slate-500 whitespace-nowrap">{checked}/{total}</span>
    </div>
  )
}

function SortBtn({ col, sortCol, sortDir, onSort }) {
  return (
    <button onClick={() => onSort(col)} className="ml-1 inline-flex flex-col opacity-50 hover:opacity-100 transition-opacity">
      <ChevronUp className={cn('w-2.5 h-2.5 -mb-0.5', sortCol === col && sortDir === 'asc' ? 'text-indigo-500 opacity-100' : '')} />
      <ChevronDown className={cn('w-2.5 h-2.5', sortCol === col && sortDir === 'desc' ? 'text-indigo-500 opacity-100' : '')} />
    </button>
  )
}

// ─── CONFIRM MODAL ────────────────────────────────────────────────────────────

function ConfirmModal({ open, onClose, onConfirm, title, message, icon: Icon, iconBg, btnLabel, btnColor, loading }) {
  if (!open) return null
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-[60] bg-black/50 backdrop-blur-sm flex items-center justify-center p-4" onClick={onClose}>
      <motion.div initial={{ scale: 0.95, y: 12 }} animate={{ scale: 1, y: 0 }} onClick={e => e.stopPropagation()}
        className="w-full max-w-sm bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-2xl p-6">
        <div className={cn('w-12 h-12 rounded-2xl flex items-center justify-center mb-4', iconBg || 'bg-indigo-50 dark:bg-indigo-950')}>
          {Icon && <Icon className={cn('w-6 h-6', btnColor?.includes('rose') ? 'text-rose-500' : 'text-indigo-500')} />}
        </div>
        <h3 className="font-bold text-slate-900 dark:text-white font-display mb-2">{title}</h3>
        <p className="text-sm text-slate-600 dark:text-slate-400 mb-6 leading-relaxed">{message}</p>
        <div className="flex gap-3">
          <button onClick={onClose} disabled={loading} className="flex-1 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-600 disabled:opacity-50">Batal</button>
          <button onClick={onConfirm} disabled={loading} className={cn('flex-1 py-2.5 rounded-xl text-sm font-semibold text-white disabled:opacity-50 flex items-center justify-center gap-2', btnColor || 'bg-indigo-600 hover:bg-indigo-700')}>
            {loading ? <><Loader2 className="w-4 h-4 animate-spin" /> Proses...</> : btnLabel || 'Konfirmasi'}
          </button>
        </div>
      </motion.div>
    </motion.div>
  )
}

// ─── DETAIL MODAL ─────────────────────────────────────────────────────────────

function DetailModal({ item, onClose, onRefresh }) {
  const [tab, setTab] = useState('ringkasan')
  const [checklist, setChecklist] = useState({})
  const [catatan, setCatatan] = useState('')
  const [hasil, setHasil] = useState('')
  const [saving, setSaving] = useState(false)
  const [confirmAction, setConfirmAction] = useState(null)
  const [actionLoading, setActionLoading] = useState(false)

  // Load checklist data from API when item changes
  useEffect(() => {
    if (!item) return
    setTab('ringkasan')

    // Set from item's checklist_verifikasi relation
    const cv = item.checklist_verifikasi
    if (cv) {
      setChecklist({
        kelengkapan_data: cv.kelengkapan_data || false,
        keabsahan_identitas: cv.keabsahan_identitas || false,
        relevansi_kategori: cv.relevansi_kategori || false,
        bukti_cukup: cv.bukti_cukup || false,
        bukan_duplikat: cv.bukan_duplikat || false,
      })
      setCatatan(cv.catatan_verifikator || '')
      setHasil(cv.hasil_pemeriksaan || '')
    } else {
      setChecklist({ kelengkapan_data: false, keabsahan_identitas: false, relevansi_kategori: false, bukti_cukup: false, bukan_duplikat: false })
      setCatatan('')
      setHasil('')
    }
  }, [item])

  if (!item) return null

  const checklistDone = Object.values(checklist).filter(Boolean).length
  const checklistTotal = Object.keys(checklist).length
  const allChecked = checklistDone === checklistTotal

  // Extract data from nested API response
  const kategoriNama = item.kategori_pengaduan?.nama || item.kategori || ''
  const nomorTiket = item.nomor_tiket || item.nomorTiket
  const terlapor = item.detail_laporan ? { nama: item.detail_laporan.nama_terlapor, jabatan: item.detail_laporan.jabatan_terlapor } : item.terlapor || {}
  const lokasi = item.detail_laporan?.lokasi_kejadian || item.lokasi || ''
  const kotaKab = item.detail_laporan?.kota_kabupaten?.nama || item.detail_laporan?.kota_kabupaten_text || item.kotaKabupaten || ''
  const deskripsi = item.detail_laporan?.uraian_kejadian || item.deskripsi || ''
  const assignedNama = item.users?.nama || item.assignedTo || 'Belum ditugaskan'
  const buktiFiles = (item.files || []).filter(f => f.jenis === 'bukti')
  const timeline = item.tracking_status || item.timeline || []
  const pelapor = item.pelapor || {}

  const tanggalLapor = item.created_at ? new Date(item.created_at).toLocaleDateString('id-ID') : item.tanggalLapor || ''
  const tanggalKejadian = item.detail_laporan?.tanggal_kejadian ? new Date(item.detail_laporan.tanggal_kejadian).toLocaleDateString('id-ID') : item.tanggalKejadian || ''
  const lastUpdate = item.updated_at ? new Date(item.updated_at).toLocaleDateString('id-ID') : item.lastUpdate || ''

  // Save checklist + catatan to API
  const handleSave = async () => {
    setSaving(true)
    try {
      await verifikasiService.updateChecklist(item.id, checklist)
      await verifikasiService.updateCatatan(item.id, { catatan_verifikator: catatan, hasil_pemeriksaan: hasil })
      onRefresh?.()
    } catch (e) {
      alert(e.response?.data?.message || 'Gagal menyimpan verifikasi')
    } finally {
      setSaving(false)
    }
  }

  // Change status via API
  const handleStatusChange = async (newStatus) => {
    setActionLoading(true)
    try {
      await pengaduanService.updateStatus(item.id, newStatus)
      setConfirmAction(null)
      onClose()
      onRefresh?.()
    } catch (e) {
      alert(e.response?.data?.message || 'Gagal mengubah status')
    } finally {
      setActionLoading(false)
    }
  }

  const TABS = [
    { id: 'ringkasan', label: 'Ringkasan', icon: FileText },
    { id: 'pelapor', label: 'Data Pelapor', icon: User },
    { id: 'bukti', label: 'Bukti', icon: Paperclip, count: buktiFiles.length },
    { id: 'verifikasi', label: 'Verifikasi', icon: ClipboardCheck },
    { id: 'timeline', label: 'Timeline', icon: Activity },
  ]

  return (
    <AnimatePresence>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4" onClick={onClose}>
        <motion.div initial={{ scale: 0.94, y: 20 }} animate={{ scale: 1, y: 0 }}
          onClick={e => e.stopPropagation()}
          className="w-full max-w-3xl max-h-[92vh] flex flex-col bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-2xl overflow-hidden">

          {/* Header */}
          <div className="flex-shrink-0 px-6 py-4 border-b border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-start gap-3 flex-1 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-indigo-100 dark:bg-indigo-900 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <ShieldCheck className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-mono text-sm font-bold text-indigo-600 dark:text-indigo-400">{nomorTiket}</span>
                    <StatusBadge status={item.status} />
                    <VerifBadge v={item.status_verif || item.statusVerif} />
                  </div>
                  <h2 className="font-bold text-slate-900 dark:text-white mt-1 text-sm line-clamp-1">{item.judul}</h2>
                  <div className="flex items-center gap-3 mt-1 flex-wrap">
                    <span className={cn('text-xs px-2 py-0.5 rounded-md font-medium', KATEGORI_COLOR[kategoriNama])}>{kategoriNama}</span>
                    <span className={cn('text-xs px-2 py-0.5 rounded-md font-medium', PRIORITAS_CFG[item.prioritas])}>{item.prioritas}</span>
                  </div>
                </div>
              </div>
              <button onClick={onClose} className="w-8 h-8 rounded-xl flex items-center justify-center hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-400 flex-shrink-0">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex items-center gap-0.5 mt-4 -mb-px overflow-x-auto">
              {TABS.map(({ id, label, icon: Icon, count }) => (
                <button key={id} onClick={() => setTab(id)}
                  className={cn('flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-t-lg border-b-2 transition-all whitespace-nowrap',
                    tab === id ? 'text-indigo-600 dark:text-indigo-400 border-indigo-500 bg-white dark:bg-slate-900' : 'text-slate-500 border-transparent hover:text-slate-700')}>
                  <Icon className="w-3.5 h-3.5" />{label}
                  {count !== undefined && count > 0 && <span className="w-4 h-4 rounded-full bg-indigo-100 dark:bg-indigo-900 text-indigo-600 text-[9px] font-bold flex items-center justify-center">{count}</span>}
                </button>
              ))}
            </div>
          </div>

          {/* Body */}
          <div className="flex-1 overflow-y-auto">
            <AnimatePresence mode="wait">
              <motion.div key={tab} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} className="p-6">

                {tab === 'ringkasan' && (
                  <div className="space-y-5">
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                      {[
                        { label: 'Tanggal Lapor', val: tanggalLapor },
                        { label: 'Tanggal Kejadian', val: tanggalKejadian },
                        { label: 'Terakhir Update', val: lastUpdate },
                        { label: 'Kota/Kabupaten', val: kotaKab },
                        { label: 'Ditugaskan ke', val: assignedNama },
                        { label: 'Jumlah Bukti', val: `${buktiFiles.length} file` },
                      ].map(({ label, val }) => (
                        <div key={label} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700">
                          <p className="text-[10px] text-slate-400 mb-1 font-medium uppercase tracking-wider">{label}</p>
                          <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">{val || '-'}</p>
                        </div>
                      ))}
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Lokasi Kejadian</p>
                      <div className="flex items-start gap-2 p-3 rounded-xl bg-slate-50 dark:bg-slate-800">
                        <MapPin className="w-4 h-4 text-slate-400 flex-shrink-0 mt-0.5" />
                        <span className="text-sm text-slate-700 dark:text-slate-300">{lokasi}{kotaKab ? `, ${kotaKab}` : ''}</span>
                      </div>
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Terlapor</p>
                      <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-800">
                        <div className="w-8 h-8 rounded-lg bg-rose-100 dark:bg-rose-900 flex items-center justify-center flex-shrink-0"><User className="w-4 h-4 text-rose-600" /></div>
                        <div>
                          <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">{terlapor.nama || '-'}</p>
                          <p className="text-xs text-slate-400">{terlapor.jabatan || '-'}</p>
                        </div>
                      </div>
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Uraian Kejadian</p>
                      <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed bg-slate-50 dark:bg-slate-800 rounded-xl p-4 border border-slate-100 dark:border-slate-700">{deskripsi || 'Tidak ada uraian.'}</p>
                    </div>
                    {hasil && (
                      <div>
                        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Hasil Pemeriksaan</p>
                        <div className="flex items-start gap-2 p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                          <p className="text-sm text-emerald-800 dark:text-emerald-300 leading-relaxed">{hasil}</p>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {tab === 'pelapor' && (
                  <div className="space-y-4">
                    <div className="flex items-start gap-3 p-4 rounded-xl bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800">
                      <AlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
                      <p className="text-xs text-amber-700 dark:text-amber-300">Data pelapor bersifat <strong>rahasia</strong>. Hanya untuk keperluan verifikasi.</p>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {[
                        { icon: User, label: 'Nama', val: pelapor.nama_lengkap || pelapor.nama || 'Anonim' },
                        { icon: Hash, label: 'Email', val: pelapor.email || '-' },
                        { icon: Hash, label: 'No. HP', val: pelapor.no_hp || pelapor.noHp || '-' },
                        { icon: MapPin, label: 'Alamat', val: pelapor.alamat || '-' },
                      ].map(({ icon: Ic, label, val }) => (
                        <div key={label} className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700">
                          <div className="flex items-center gap-1.5 mb-1.5"><Ic className="w-3.5 h-3.5 text-slate-400" /><span className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">{label}</span></div>
                          <p className="text-sm font-medium text-slate-800 dark:text-slate-200">{val}</p>
                        </div>
                      ))}
                    </div>
                    <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700">
                      <div className="flex items-center gap-1.5 mb-1.5"><User className="w-3.5 h-3.5 text-rose-500" /><span className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">Pihak Terlapor</span></div>
                      <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">{terlapor.nama || '-'}</p>
                      <p className="text-xs text-slate-400 mt-0.5">{terlapor.jabatan || '-'}</p>
                    </div>
                  </div>
                )}

                {tab === 'bukti' && (
                  <div className="space-y-4">
                    {buktiFiles.length === 0 ? (
                      <div className="flex flex-col items-center py-12 text-center">
                        <div className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center mb-3"><Paperclip className="w-5 h-5 text-slate-400" /></div>
                        <p className="text-sm font-medium text-slate-600 dark:text-slate-400">Tidak ada bukti dilampirkan</p>
                      </div>
                    ) : (
                      <>
                        <div className="flex items-center gap-2 p-3 rounded-xl bg-blue-50 dark:bg-blue-950/50 border border-blue-200 dark:border-blue-800">
                          <Info className="w-4 h-4 text-blue-600 flex-shrink-0" />
                          <p className="text-xs text-blue-700 dark:text-blue-300">{buktiFiles.length} file bukti. Verifikasi sebelum melanjutkan.</p>
                        </div>
                        <div className="space-y-3">
                          {buktiFiles.map((b, i) => {
                            const ext = b.nama_file?.split('.').pop()?.toLowerCase() || ''
                            const tipe = ['jpg','jpeg','png','gif'].includes(ext) ? 'image' : ['mp3','m4a','wav'].includes(ext) ? 'audio' : ['mp4'].includes(ext) ? 'video' : 'document'
                            return (
                              <motion.div key={i} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}
                                className="flex items-center gap-4 p-4 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-indigo-200 transition-colors group">
                                <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950 flex items-center justify-center text-xl flex-shrink-0">{FILE_ICON[tipe] || '📎'}</div>
                                <div className="flex-1 min-w-0">
                                  <p className="text-sm font-semibold text-slate-800 dark:text-slate-200 truncate">{b.nama_file}</p>
                                  <div className="flex items-center gap-3 mt-0.5">
                                    <span className="text-xs text-slate-400">{b.ukuran ? `${(b.ukuran / 1024 / 1024).toFixed(1)} MB` : '-'}</span>
                                    <span className="text-xs px-1.5 py-0.5 rounded-md bg-slate-100 dark:bg-slate-700 text-slate-500 capitalize">{tipe}</span>
                                  </div>
                                </div>
                                <button className="px-3 py-1.5 rounded-lg bg-indigo-50 dark:bg-indigo-950 text-indigo-600 text-xs font-medium hover:bg-indigo-100 opacity-0 group-hover:opacity-100">Unduh</button>
                              </motion.div>
                            )
                          })}
                        </div>
                      </>
                    )}
                  </div>
                )}

                {tab === 'verifikasi' && (
                  <div className="space-y-6">
                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Checklist Verifikasi</p>
                        <span className={cn('text-xs font-bold', allChecked ? 'text-emerald-600' : 'text-amber-600')}>{checklistDone}/{checklistTotal} terpenuhi</span>
                      </div>
                      <div className="space-y-2.5">
                        {Object.entries(CHECKLIST_LABELS).map(([key, label]) => {
                          const checked = checklist[key]
                          return (
                            <motion.button key={key} whileHover={{ x: 2 }}
                              onClick={() => setChecklist(prev => ({ ...prev, [key]: !prev[key] }))}
                              className={cn('w-full flex items-center gap-3 p-3.5 rounded-xl border transition-all text-left',
                                checked ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-200 dark:border-emerald-800' : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700')}>
                              <motion.div animate={{ scale: checked ? [1.2, 1] : 1 }}>
                                {checked ? <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" /> : <Square className="w-5 h-5 text-slate-400 flex-shrink-0" />}
                              </motion.div>
                              <span className={cn('text-sm font-medium flex-1', checked ? 'text-emerald-800 dark:text-emerald-300' : 'text-slate-700 dark:text-slate-300')}>{label}</span>
                              {key === 'bukan_duplikat' && checked && <span className="text-xs px-2 py-0.5 rounded-full bg-rose-100 text-rose-600 font-medium">Duplikat!</span>}
                            </motion.button>
                          )
                        })}
                      </div>
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2 block">Catatan Verifikator</label>
                      <textarea rows={3} value={catatan} onChange={e => setCatatan(e.target.value)} placeholder="Catatan hasil verifikasi..."
                        className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/15 resize-none" />
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2 block">Hasil & Kesimpulan Pemeriksaan</label>
                      <textarea rows={3} value={hasil} onChange={e => setHasil(e.target.value)} placeholder="Hasil pemeriksaan..."
                        className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/15 resize-none" />
                    </div>
                    <button onClick={handleSave} disabled={saving}
                      className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm disabled:opacity-50 shadow-md shadow-indigo-500/20">
                      {saving ? <><Loader2 className="w-4 h-4 animate-spin" /> Menyimpan...</> : <><CheckCircle2 className="w-4 h-4" /> Simpan Hasil Verifikasi</>}
                    </button>
                  </div>
                )}

                {tab === 'timeline' && (
                  <div className="relative pl-6 space-y-4">
                    <div className="absolute left-2.5 top-1 bottom-1 w-px bg-slate-200 dark:bg-slate-700" />
                    {timeline.map((t, i) => {
                      const status = t.status_baru || t.status
                      const tgl = t.created_at ? new Date(t.created_at).toLocaleDateString('id-ID') : t.tgl
                      const oleh = t.users_tracking_status_diubah_olehTousers?.nama || t.oleh || 'Sistem'
                      return (
                        <motion.div key={i} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.08 }} className="relative">
                          <div className={cn('absolute -left-4 top-1 w-3 h-3 rounded-full border-2 border-white dark:border-slate-900', STATUS_CFG[status]?.dot)} />
                          <div className="bg-slate-50 dark:bg-slate-800 rounded-xl p-3.5 border border-slate-100 dark:border-slate-700">
                            <div className="flex items-center justify-between gap-2 mb-1.5">
                              <StatusBadge status={status} />
                              <span className="text-[10px] text-slate-400 flex-shrink-0">{tgl}</span>
                            </div>
                            <p className="text-sm font-medium text-slate-700 dark:text-slate-300">{t.aksi}</p>
                            <p className="text-xs text-slate-400 mt-0.5">Oleh: {oleh}</p>
                          </div>
                        </motion.div>
                      )
                    })}
                    {timeline.length === 0 && <p className="text-sm text-slate-400 pl-2">Belum ada riwayat.</p>}
                  </div>
                )}

              </motion.div>
            </AnimatePresence>
          </div>

          {/* Footer */}
          <div className="flex-shrink-0 px-6 py-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50">
            <div className="flex items-center gap-2 flex-wrap justify-between">
              <div className="flex items-center gap-2 flex-wrap">
                {STATUS_NEXT[item.status] && (
                  <button onClick={() => setConfirmAction({ type: 'advance', status: STATUS_NEXT[item.status] })}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-sm">
                    <ArrowRight className="w-3.5 h-3.5" /> Lanjutkan ke: {STATUS_NEXT[item.status]}
                  </button>
                )}
                {item.status !== 'Ditolak' && item.status !== 'Selesai' && (
                  <button onClick={() => setConfirmAction({ type: 'reject' })}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-rose-50 dark:bg-rose-950 text-rose-600 text-xs font-semibold border border-rose-200 dark:border-rose-800">
                    <Ban className="w-3.5 h-3.5" /> Tolak
                  </button>
                )}
              </div>
              <button onClick={onClose} className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 text-xs font-medium hover:bg-white dark:hover:bg-slate-900">Tutup</button>
            </div>
          </div>
        </motion.div>
      </motion.div>

      {confirmAction?.type === 'advance' && (
        <ConfirmModal open title={`Lanjutkan ke "${confirmAction.status}"`}
          message={`Ubah status menjadi "${confirmAction.status}"? Pastikan checklist dan catatan sudah diisi.`}
          icon={ArrowRight} btnLabel="Ya, Lanjutkan" btnColor="bg-indigo-600 hover:bg-indigo-700" loading={actionLoading}
          onClose={() => setConfirmAction(null)} onConfirm={() => handleStatusChange(confirmAction.status)} />
      )}
      {confirmAction?.type === 'reject' && (
        <ConfirmModal open title="Tolak Laporan"
          message="Laporan akan ditolak. Pastikan alasan penolakan sudah ditulis di catatan verifikator."
          icon={Ban} btnLabel="Ya, Tolak" btnColor="bg-rose-600 hover:bg-rose-700" loading={actionLoading}
          onClose={() => setConfirmAction(null)} onConfirm={() => handleStatusChange('Ditolak')} />
      )}
    </AnimatePresence>
  )
}

// ─── MAIN PAGE ────────────────────────────────────────────────────────────────

export default function VerifikasiPage() {
  const [data, setData] = useState([])
  const [meta, setMeta] = useState({ page: 1, limit: 8, total: 0, totalPages: 1 })
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState(null)
  const [search, setSearch] = useState('')
  const [filterStatus, setFS] = useState('')
  const [filterVerif, setFV] = useState('')
  const [filterKat, setFK] = useState('')
  const [filterPrio, setFP] = useState('')
  const [sortCol, setSortCol] = useState('created_at')
  const [sortDir, setSortDir] = useState('desc')
  const [page, setPage] = useState(1)
  const [detailItem, setDetailItem] = useState(null)
  const [showFilters, setShowFilters] = useState(false)

  console.log("halo",stats)
 

  // Fetch data from API
  const fetchData = useCallback(async () => {
    setLoading(true)
    try {
      const res = await pengaduanService.getAll({
        page, limit: 8,
        search: search || undefined,
        status: filterStatus || undefined,
        status_verif: filterVerif || undefined,
        kategori: filterKat || undefined,
        prioritas: filterPrio || undefined,
        sort_by: sortCol, sort_dir: sortDir,
      })
      setData(res.data || [])
      setMeta(res.meta || { page: 1, limit: 8, total: 0, totalPages: 1 })
    } catch (e) { console.error(e); setData([]) }
    finally { setLoading(false) }
  }, [page, search, filterStatus, filterVerif, filterKat, filterPrio, sortCol, sortDir])

  const fetchStats = useCallback(async () => {
    try {
      const res = await dashboardService.getStats()
      setStats(res)
    } catch (e) {}
  }, [])

  useEffect(() => { fetchData() }, [fetchData])
  useEffect(() => { fetchStats() }, [fetchStats])

  // Open detail with full data
  const handleViewDetail = async (row) => {
    try {
      const detail = await pengaduanService.getById(row.id)
      setDetailItem(detail)
    } catch (e) { setDetailItem(row) }
  }

  const handleRefresh = () => { fetchData(); fetchStats() }

  const toggleSort = (col) => {
    if (sortCol === col) setSortDir(d => d === 'asc' ? 'desc' : 'asc')
    else { setSortCol(col); setSortDir('desc') }
    setPage(1)
  }

  const resetFilters = () => { setSearch(''); setFS(''); setFV(''); setFK(''); setFP(''); setPage(1) }
  const activeFilterCount = [filterStatus, filterVerif, filterKat, filterPrio].filter(Boolean).length

  // Computed stats
  const needAction = stats ? (stats.baru || 0)  : 0

  return (
    <div className="space-y-6">

      {/* Header */}
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <div className="w-8 h-8 rounded-xl bg-indigo-100 dark:bg-indigo-900 flex items-center justify-center">
              <ShieldCheck className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
            </div>
            <h2 className="text-xl font-bold font-display text-slate-900 dark:text-white">Verifikasi & Pemeriksaan</h2>
          </div>
          <p className="text-sm text-slate-500 dark:text-slate-400 ml-10">Tinjau, verifikasi, dan proses laporan pengaduan</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={handleRefresh} disabled={loading} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-600 disabled:opacity-50">
            <RefreshCw className={cn('w-3.5 h-3.5', loading && 'animate-spin')} /> {loading ? 'Memuat...' : 'Refresh'}
          </button>
          <button className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-md shadow-indigo-500/20">
            <Download className="w-3.5 h-3.5" /> Export
          </button>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {[
          { label: 'Total Laporan', val: stats?.total, color: 'text-indigo-600 dark:text-indigo-400', bg: 'bg-indigo-100 dark:bg-indigo-900', icon: FileText, filter: resetFilters },
          { label: 'Perlu Tindakan', val: needAction, color: 'text-amber-600 dark:text-amber-400', bg: 'bg-amber-100 dark:bg-amber-900', icon: AlertTriangle, filter: () => { setFS('Baru'); setPage(1) } },
          { label: 'Belum Diverif.', val: stats?.baru ?? '—', color: 'text-slate-600 dark:text-slate-400', bg: 'bg-slate-100 dark:bg-slate-800', icon: CircleHelp, filter: () => { setFV('unverified'); setPage(1) } },
          { label: 'Sebagian Verif.', val: stats?.diverifikasi ?? '—', color: 'text-amber-600 dark:text-amber-400', bg: 'bg-amber-100 dark:bg-amber-900', icon: Clock, filter: () => { setFV('pending'); setPage(1) } },
          { label: 'Terverifikasi', val: stats?.total_verified ?? '—', color: 'text-emerald-600 dark:text-emerald-400', bg: 'bg-emerald-100 dark:bg-emerald-900', icon: BadgeCheck, filter: () => { setFV('verified'); setPage(1) } },
          { label: 'Ditolak', val: stats?.ditolak ?? '—', color: 'text-rose-600 dark:text-rose-400', bg: 'bg-rose-100 dark:bg-rose-900', icon: Ban, filter: () => { setFV('rejected'); setPage(1) } },
        ].map(({ label, val, color, bg, icon: Icon, filter }) => (
          <motion.button key={label} whileHover={{ y: -3 }} onClick={filter}
            className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-left hover:shadow-md transition-all group">
            <div className={cn('w-8 h-8 rounded-xl flex items-center justify-center mb-2.5', bg)}><Icon className={cn('w-4 h-4', color)} /></div>
            <div className={cn('text-2xl font-bold font-display', color)}>{val}</div>
            <div className="text-[11px] text-slate-500 mt-0.5">{label}</div>
          </motion.button>
        ))}
      </div>

      {/* Need action banner */}
      {needAction > 0 && (
        <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-3 p-4 rounded-xl bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800">
          <div className="w-8 h-8 rounded-lg bg-amber-100 dark:bg-amber-900 flex items-center justify-center flex-shrink-0"><AlertTriangle className="w-4 h-4 text-amber-600" /></div>
          <div className="flex-1">
            <p className="text-sm font-semibold text-amber-800 dark:text-amber-200">{needAction} laporan membutuhkan tindakan segera</p>
            <p className="text-xs text-amber-600/80">Laporan berstatus <strong>Baru</strong> dan <strong>Diverifikasi</strong> belum ditindaklanjuti.</p>
          </div>
          <button onClick={() => { setFS('Baru'); setPage(1) }} className="text-xs font-semibold text-amber-700 underline underline-offset-2">Lihat →</button>
        </motion.div>
      )}

      {/* Table */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 overflow-hidden">
        {/* Toolbar */}
        <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800 space-y-3">
          <div className="flex items-center gap-3 flex-wrap">
            <div className="flex items-center gap-2 px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex-1 min-w-[200px] max-w-sm">
              <Search className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
              <input value={search} onChange={e => { setSearch(e.target.value); setPage(1) }} placeholder="Cari tiket, judul, terlapor..."
                className="bg-transparent text-sm text-slate-700 dark:text-slate-300 placeholder:text-slate-400 outline-none w-full" />
              {search && <button onClick={() => { setSearch(''); setPage(1) }}><X className="w-3.5 h-3.5 text-slate-400" /></button>}
            </div>
            <button onClick={() => setShowFilters(v => !v)} className={cn('inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl border text-xs font-medium ml-auto',
              showFilters || activeFilterCount > 0 ? 'bg-indigo-50 dark:bg-indigo-950 border-indigo-300 text-indigo-600' : 'border-slate-200 dark:border-slate-700 text-slate-600')}>
              <SlidersHorizontal className="w-3.5 h-3.5" /> Filter
              {activeFilterCount > 0 && <span className="w-4 h-4 rounded-full bg-indigo-600 text-white text-[9px] font-bold flex items-center justify-center">{activeFilterCount}</span>}
            </button>
          </div>

          <AnimatePresence>
            {showFilters && (
              <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="flex flex-wrap gap-2 pt-1">
                {[
                  { label: 'Status', val: filterStatus, set: setFS, opts: Object.keys(STATUS_CFG) },
                  { label: 'Verifikasi', val: filterVerif, set: setFV, opts: Object.keys(VERIF_CFG) },
                  { label: 'Kategori', val: filterKat, set: setFK, opts: Object.keys(KATEGORI_COLOR) },
                  { label: 'Prioritas', val: filterPrio, set: setFP, opts: ['Tinggi', 'Sedang', 'Rendah'] },
                ].map(({ label, val, set, opts }) => (
                  <select key={label} value={val} onChange={e => { set(e.target.value); setPage(1) }}
                    className={cn('px-3 py-2 rounded-xl text-xs outline-none cursor-pointer border',
                      val ? 'bg-indigo-50 border-indigo-300 text-indigo-700' : 'bg-slate-50 border-slate-200 text-slate-600')}>
                    <option value="">Semua {label}</option>
                    {opts.map(o => <option key={o} value={o}>{label === 'Verifikasi' ? VERIF_CFG[o]?.label : o}</option>)}
                  </select>
                ))}
                {activeFilterCount > 0 && (
                  <button onClick={resetFilters} className="px-3 py-2 rounded-xl text-xs font-medium text-rose-600 bg-rose-50 border border-rose-200 inline-flex items-center gap-1"><X className="w-3 h-3" /> Reset</button>
                )}
              </motion.div>
            )}
          </AnimatePresence>

          <span className="text-xs text-slate-500">{loading ? 'Memuat...' : `${data.length} dari ${meta.total} laporan`}</span>
        </div>

        {/* Table body */}
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50/70 dark:bg-slate-800/40 border-b border-slate-100 dark:border-slate-800">
                {[
                  { col: 'nomor_tiket', label: 'No. Tiket', w: 'w-36' },
                  { col: 'judul', label: 'Ringkasan', w: 'min-w-[200px]' },
                  { col: null, label: 'Kategori', w: 'w-44' },
                  { col: 'created_at', label: 'Tgl Lapor', w: 'w-28' },
                  { col: 'status', label: 'Status', w: 'w-40' },
                  { col: 'status_verif', label: 'Verifikasi', w: 'w-44' },
                  { col: 'prioritas', label: 'Prioritas', w: 'w-24' },
                  { col: null, label: 'Checklist', w: 'w-36' },
                  { col: null, label: 'Bukti', w: 'w-20' },
                ].map(({ col, label, w }) => (
                  <th key={label} className={cn('px-4 py-3 text-left text-xs font-semibold text-slate-500 whitespace-nowrap', w)}>
                    {col ? <span className="flex items-center">{label}<SortBtn col={col} sortCol={sortCol} sortDir={sortDir} onSort={toggleSort} /></span> : label}
                  </th>
                ))}
                <th className="px-4 py-3 text-right text-xs font-semibold text-slate-500 w-24">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={10} className="py-16 text-center"><Loader2 className="w-6 h-6 animate-spin text-indigo-500 mx-auto mb-2" /><p className="text-sm text-slate-400">Memuat data...</p></td></tr>
              ) : data.length === 0 ? (
                <tr><td colSpan={10} className="py-16 text-center">
                  <ShieldCheck className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                  <p className="text-sm font-medium text-slate-600 dark:text-slate-400">Tidak ada laporan ditemukan</p>
                  <button onClick={resetFilters} className="text-xs text-indigo-600 hover:underline font-medium mt-2">Reset filter</button>
                </td></tr>
              ) : (
                <AnimatePresence mode="wait">
                  {data.map((row, i) => {
                    const katNama = row.kategori_pengaduan?.nama || ''
                    const verifStatus = row.status_verif || 'unverified'
                    const verifCfg = VERIF_CFG[verifStatus]
                    const VerifIcon = verifCfg?.icon || CircleHelp
                    const isUrgent = row.status === 'Baru'
                    const buktiCount = row._count?.files || 0
                    const terlapor = row.detail_laporan?.nama_terlapor || ''
                    const jabatan = row.detail_laporan?.jabatan_terlapor || ''

                    return (
                      <motion.tr key={row.id} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}
                        className={cn('border-b border-slate-50 dark:border-slate-800/50 last:border-0 transition-colors group',
                          isUrgent ? 'bg-amber-50/30 dark:bg-amber-950/10' : 'hover:bg-slate-50/80 dark:hover:bg-slate-800/30')}>
                        <td className="px-4 py-3.5">
                          <div className="flex items-center gap-1.5">
                            {isUrgent && <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse flex-shrink-0" />}
                            <button onClick={() => handleViewDetail(row)} className="font-mono text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline">{row.nomor_tiket}</button>
                          </div>
                        </td>
                        <td className="px-4 py-3.5">
                          <div className="font-medium text-xs text-slate-800 dark:text-slate-200 max-w-[200px] truncate">{row.judul}</div>
                          <div className="text-[10px] text-slate-400 mt-0.5 flex items-center gap-1"><User className="w-2.5 h-2.5" /><span className="truncate max-w-[180px]">{terlapor}{jabatan ? ` · ${jabatan}` : ''}</span></div>
                        </td>
                        <td className="px-4 py-3.5"><span className={cn('text-xs px-2 py-1 rounded-lg font-medium', KATEGORI_COLOR[katNama])}>{katNama}</span></td>
                        <td className="px-4 py-3.5"><span className="text-xs text-slate-500">{row.created_at ? new Date(row.created_at).toLocaleDateString('id-ID') : '-'}</span></td>
                        <td className="px-4 py-3.5"><StatusBadge status={row.status} /></td>
                        <td className="px-4 py-3.5">
                          <span className={cn('inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium', verifCfg?.bg, verifCfg?.color)}>
                            <VerifIcon className="w-3 h-3 flex-shrink-0" />{verifCfg?.label}
                          </span>
                        </td>
                        <td className="px-4 py-3.5"><span className={cn('text-xs px-2 py-1 rounded-lg font-medium', PRIORITAS_CFG[row.prioritas])}>{row.prioritas}</span></td>
                        <td className="px-4 py-3.5"><ChecklistProgress checklist={row.checklist_verifikasi} /></td>
                        <td className="px-4 py-3.5">
                          <div className="flex items-center gap-1.5">
                            <Paperclip className={cn('w-3.5 h-3.5', buktiCount > 0 ? 'text-indigo-500' : 'text-slate-300')} />
                            <span className={cn('text-xs font-semibold', buktiCount > 0 ? 'text-indigo-600' : 'text-slate-400')}>{buktiCount}</span>
                          </div>
                        </td>
                        <td className="px-4 py-3.5">
                          <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={() => handleViewDetail(row)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-indigo-50 dark:bg-indigo-950 text-indigo-600 text-xs font-medium hover:bg-indigo-100 border border-indigo-200 dark:border-indigo-800">
                            <Eye className="w-3 h-3" /> Detail
                          </motion.button>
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
          <div className="px-5 py-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
            <span className="text-xs text-slate-400">Halaman {meta.page} dari {meta.totalPages}</span>
            <div className="flex items-center gap-1">
              {[
                { Icon: ChevronsLeft, act: () => setPage(1), dis: page === 1 },
                { Icon: ChevronLeft, act: () => setPage(p => Math.max(p - 1, 1)), dis: page === 1 },
                { Icon: ChevronRight, act: () => setPage(p => Math.min(p + 1, meta.totalPages)), dis: page === meta.totalPages },
                { Icon: ChevronsRight, act: () => setPage(meta.totalPages), dis: page === meta.totalPages },
              ].map(({ Icon, act, dis }, i) => (
                <button key={i} onClick={act} disabled={dis} className="w-7 h-7 rounded-lg flex items-center justify-center hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30 text-slate-500">
                  <Icon className="w-3.5 h-3.5" />
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Detail Modal */}
      <DetailModal item={detailItem} onClose={() => setDetailItem(null)} onRefresh={handleRefresh} />
    </div>
  )
}