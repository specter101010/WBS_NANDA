import { useState, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Shield, Sun, Moon, ChevronLeft, ChevronRight, ArrowRight,
  User, Mail, Phone, MapPin, Calendar, FileText, Upload,
  CheckCircle2, AlertCircle, X, Eye, ImageIcon, Paperclip,
  Building2, Hash, ClipboardList, Info, Loader2, Send,
  Gift, AlertTriangle, Scale, UserX, RotateCcw, Plus,
  Ticket, Clock, Lock
} from 'lucide-react'
import { useDarkMode } from '@/hooks/useDarkMode'
import { cn } from '@/lib/utils'
import { pengaduanService } from '@/services/pengaduanService'
import { kategoriService, kotaService } from '@/services/index'
import { useEffect } from 'react'
import DisclaimerPopup from '../components/Disclaimerpopup '

// ─── CONSTANTS ──
const ACCEPT_BUKTI = '.jpg,.jpeg,.png,.gif,.pdf,.doc,.docx,.xls,.xlsx,.mp4,.mp3,.m4a,.wav,.zip'
const ACCEPT_KTP   = '.jpg,.jpeg,.png,.pdf'
const MAX_FILE_MB  = 10
const MAX_BUKTI    = 5
const STEPS = [
  { id: 1, label: 'Kategori', icon: ClipboardList },
  { id: 2, label: 'Data Pelapor', icon: User },
  { id: 3, label: 'Data Laporan', icon: FileText },
  { id: 4, label: 'Konfirmasi', icon: CheckCircle2 },
]

const KATEGORI_ICONS = { Gift, AlertTriangle, Scale, UserX }

// ─── HELPERS ──
function formatBytes(bytes) {
  if (bytes < 1024) return bytes + ' B'
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB'
  return (bytes / (1024 * 1024)).toFixed(1) + ' MB'
}

function fileIcon(name) {
  const ext = name.split('.').pop().toLowerCase()
  if (['jpg','jpeg','png','gif','webp'].includes(ext)) return ImageIcon
  return Paperclip
}

// ─── SHARED UI ──
function Label({ required, children }) {
  return (
    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
      {children}{required && <span className="text-rose-500 ml-1">*</span>}
    </label>
  )
}

function FieldWrap({ children, error }) {
  return (
    <div>
      {children}
      <AnimatePresence>
        {error && (
          <motion.p initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
            className="flex items-center gap-1.5 mt-1.5 text-xs text-rose-600 dark:text-rose-400">
            <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" /> {error}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  )
}

function Input({ icon: Icon, error, className, ...props }) {
  return (
    <div className="relative">
      {Icon && <Icon className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />}
      <input {...props} className={cn(
        'w-full py-3 rounded-xl border text-sm bg-white dark:bg-slate-900 text-slate-900 dark:text-white placeholder:text-slate-400 outline-none transition-all duration-200',
        'focus:border-indigo-500 focus:ring-3 focus:ring-indigo-500/15 hover:border-slate-300 dark:hover:border-slate-600',
        error ? 'border-rose-400 ring-3 ring-rose-400/15' : 'border-slate-200 dark:border-slate-700',
        Icon ? 'pl-10 pr-4' : 'px-4', className
      )} />
    </div>
  )
}

function Textarea({ error, className, ...props }) {
  return (
    <textarea {...props} className={cn(
      'w-full px-4 py-3 rounded-xl border text-sm bg-white dark:bg-slate-900 text-slate-900 dark:text-white placeholder:text-slate-400 outline-none transition-all duration-200 resize-none',
      'focus:border-indigo-500 focus:ring-3 focus:ring-indigo-500/15 hover:border-slate-300 dark:hover:border-slate-600',
      error ? 'border-rose-400 ring-3 ring-rose-400/15' : 'border-slate-200 dark:border-slate-700', className
    )} />
  )
}

function Select({ icon: Icon, error, children, className, ...props }) {
  return (
    <div className="relative">
      {Icon && <Icon className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none z-10" />}
      <select {...props} className={cn(
        'w-full py-3 rounded-xl border text-sm bg-white dark:bg-slate-900 text-slate-900 dark:text-white outline-none transition-all duration-200 appearance-none cursor-pointer',
        'focus:border-indigo-500 focus:ring-3 focus:ring-indigo-500/15 hover:border-slate-300 dark:hover:border-slate-600',
        error ? 'border-rose-400 ring-3 ring-rose-400/15' : 'border-slate-200 dark:border-slate-700',
        Icon ? 'pl-10 pr-10' : 'px-4 pr-10', className
      )}>{children}</select>
      <ChevronRight className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none rotate-90" />
    </div>
  )
}

// ─── FILE UPLOAD ──
function FileUpload({ hint, accept, multiple = false, maxFiles = 1, files, onChange, error }) {
  const ref = useRef()
  const handleDrop = (e) => { e.preventDefault(); addFiles(Array.from(e.dataTransfer.files)) }
  const addFiles = (newFiles) => {
    const valid = newFiles.filter(f => f.size <= MAX_FILE_MB * 1024 * 1024)
    const merged = multiple ? [...files, ...valid].slice(0, maxFiles) : valid.slice(0, 1)
    onChange(merged)
  }
  const remove = (i) => onChange(files.filter((_, idx) => idx !== i))

  return (
    <div>
      <div onDrop={handleDrop} onDragOver={e => e.preventDefault()} onClick={() => ref.current?.click()}
        className={cn('relative border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-all duration-200 group',
          error ? 'border-rose-400 bg-rose-50 dark:bg-rose-950/30' : 'border-slate-200 dark:border-slate-700 hover:border-indigo-400 dark:hover:border-indigo-600 hover:bg-indigo-50/50 dark:hover:bg-indigo-950/30'
        )}>
        <input ref={ref} type="file" accept={accept} multiple={multiple} className="hidden" onChange={e => addFiles(Array.from(e.target.files))} />
        <div className="flex flex-col items-center gap-2 pointer-events-none">
          <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 group-hover:bg-indigo-100 dark:group-hover:bg-indigo-900 flex items-center justify-center transition-colors">
            <Upload className="w-5 h-5 text-slate-400 group-hover:text-indigo-500 transition-colors" />
          </div>
          <div>
            <p className="text-sm font-medium text-slate-700 dark:text-slate-300"><span className="text-indigo-600 dark:text-indigo-400">Klik untuk unggah</span> atau seret file ke sini</p>
            <p className="text-xs text-slate-400 mt-0.5">{hint}</p>
          </div>
        </div>
      </div>
      <AnimatePresence>
        {files.length > 0 && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="mt-3 space-y-2">
            {files.map((file, i) => {
              const IconComp = fileIcon(file.name)
              return (
                <motion.div key={i} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -10 }}
                  className="flex items-center gap-3 px-3 py-2.5 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                  <div className="w-8 h-8 rounded-lg bg-indigo-100 dark:bg-indigo-900 flex items-center justify-center flex-shrink-0">
                    <IconComp className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium text-slate-800 dark:text-slate-200 truncate">{file.name}</p>
                    <p className="text-[10px] text-slate-400">{formatBytes(file.size)}</p>
                  </div>
                  <button type="button" onClick={(e) => { e.stopPropagation(); remove(i) }}
                    className="w-6 h-6 rounded-full flex items-center justify-center hover:bg-rose-100 dark:hover:bg-rose-950 text-slate-400 hover:text-rose-500 transition-colors">
                    <X className="w-3.5 h-3.5" />
                  </button>
                </motion.div>
              )
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

// ─── STEP INDICATOR ──
function StepIndicator({ current }) {
  return (
    <div className="flex items-center justify-center gap-0">
      {STEPS.map((step, i) => {
        const done = current > step.id, active = current === step.id
        const Icon = step.icon
        return (
          <div key={step.id} className="flex items-center">
            <div className="flex flex-col items-center gap-1.5">
              <motion.div animate={{ scale: active ? 1.1 : 1 }}
                className={cn('w-9 h-9 rounded-full flex items-center justify-center border-2 transition-all duration-300',
                  done ? 'bg-indigo-600 border-indigo-600 text-white' :
                  active ? 'bg-indigo-600 border-indigo-600 text-white shadow-lg shadow-indigo-500/30' :
                  'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-400'
                )}>
                {done ? <CheckCircle2 className="w-5 h-5" /> : <Icon className="w-4 h-4" />}
              </motion.div>
              <span className={cn('text-[10px] font-medium whitespace-nowrap',
                active ? 'text-indigo-600 dark:text-indigo-400' : done ? 'text-slate-600 dark:text-slate-400' : 'text-slate-400 dark:text-slate-600'
              )}>{step.label}</span>
            </div>
            {i < STEPS.length - 1 && (
              <div className={cn('w-16 sm:w-24 h-0.5 mx-2 mb-4 rounded-full transition-all duration-500',
                current > step.id ? 'bg-indigo-500' : 'bg-slate-200 dark:bg-slate-700'
              )} />
            )}
          </div>
        )
      })}
    </div>
  )
}

// ─── SUCCESS VIEW ──
function SuccessView({ ticketNumber }) {
  return (
    <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="text-center py-10 px-4">
      <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
        className="w-24 h-24 rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center mx-auto mb-6 shadow-xl shadow-indigo-500/30">
        <CheckCircle2 className="w-12 h-12 text-white" />
      </motion.div>
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
        <h2 className="text-2xl font-bold font-display text-slate-900 dark:text-white mb-2">Laporan Berhasil Dikirim!</h2>
        <p className="text-slate-500 dark:text-slate-400 text-sm mb-8 max-w-sm mx-auto leading-relaxed">
          Laporan Anda telah diterima dan akan diproses oleh tim kami.
        </p>
        <div className="inline-flex flex-col items-center gap-2 px-8 py-5 rounded-2xl bg-indigo-50 dark:bg-indigo-950 border-2 border-indigo-200 dark:border-indigo-800 mb-6">
          <span className="text-xs text-indigo-500 font-semibold uppercase tracking-widest">Nomor Tiket Anda</span>
          <span className="text-2xl font-bold font-mono text-indigo-700 dark:text-indigo-300 tracking-wider">{ticketNumber}</span>
        </div>
        <div className="grid grid-cols-3 gap-3 max-w-sm mx-auto mb-8">
          {[
            { icon: Mail, label: 'Konfirmasi dikirim ke email Anda' },
            { icon: Clock, label: 'Verifikasi 1–3 hari kerja' },
            { icon: Shield, label: 'Identitas Anda tetap anonim' },
          ].map(({ icon: Icon, label }) => (
            <div key={label} className="flex flex-col items-center gap-2 p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
              <Icon className="w-5 h-5 text-indigo-500" />
              <span className="text-[10px] text-slate-500 dark:text-slate-400 text-center leading-snug">{label}</span>
            </div>
          ))}
        </div>
        <a href="/" className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white font-semibold text-sm hover:from-indigo-700 hover:to-violet-700 transition-all shadow-lg shadow-indigo-500/25">
          Kembali ke Beranda
        </a>
      </motion.div>
    </motion.div>
  )
}

// ─── INITIAL DATA ──
const INITIAL_DATA = {
  kategori_id: '', tipePelaporan: '', nomorTiketLama: '',
  email: '', namaLengkap: '', alamat: '', fotoKtp: [], noHp: '',
  namaTerlapor: '', lokasiKejadian: '', kotaKejadian: '', tanggalKejadian: '', uraianKejadian: '', buktiFIles: [],
}

// ─── MAIN PAGE ──
export default function FormPengaduanPage() {
  const { isDark, toggle } = useDarkMode()
  const [showDisclaimer, setShowDisclaimer] = useState(true)
  const [step, setStep] = useState(1)
  const [data, setData] = useState(INITIAL_DATA)
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [ticketNumber, setTicketNumber] = useState('')
  const [kategoriList, setKategoriList] = useState([])
  const [kotaList, setKotaList] = useState([])
  const topRef = useRef()

  // Fetch master data on mount
  useEffect(() => {
    kategoriService.getAll(true).then(setKategoriList).catch(() => {})
    kotaService.getAll().then(setKotaList).catch(() => {})
  }, [])

  const onChange = (field, value) => {
    setData(prev => ({ ...prev, [field]: value }))
    if (errors[field]) setErrors(prev => ({ ...prev, [field]: '' }))
  }

  const validate = () => {
    const e = {}
    if (step === 1) {
      if (!data.kategori_id) e.kategori_id = 'Pilih salah satu kategori pelanggaran.'
      if (!data.tipePelaporan) e.tipePelaporan = 'Pilih tipe pelaporan.'
    }
    if (step === 2) {
      if (!data.email) e.email = 'Email wajib diisi.'
      else if (!/\S+@\S+\.\S+/.test(data.email)) e.email = 'Format email tidak valid.'
      if (!data.namaLengkap) e.namaLengkap = 'Nama lengkap wajib diisi.'
      if (!data.alamat) e.alamat = 'Alamat wajib diisi.'
      if (!data.fotoKtp.length) e.fotoKtp = 'Foto KTP wajib diunggah.'
      if (!data.noHp) e.noHp = 'Nomor HP wajib diisi.'
    }
    if (step === 3) {
      if (!data.namaTerlapor) e.namaTerlapor = 'Nama terlapor wajib diisi.'
      if (!data.lokasiKejadian) e.lokasiKejadian = 'Lokasi kejadian wajib diisi.'
      if (!data.kotaKejadian) e.kotaKejadian = 'Pilih kota/kabupaten.'
      if (!data.tanggalKejadian) e.tanggalKejadian = 'Tanggal kejadian wajib diisi.'
      if (!data.uraianKejadian || data.uraianKejadian.length < 50) e.uraianKejadian = 'Uraian minimal 50 karakter.'
    }
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const next = () => { if (!validate()) return; topRef.current?.scrollIntoView({ behavior: 'smooth' }); setStep(s => Math.min(s + 1, 4)) }
  const prev = () => { topRef.current?.scrollIntoView({ behavior: 'smooth' }); setStep(s => Math.max(s - 1, 1)) }

  const submit = async () => {
    setLoading(true)
    try {
      // 1. Upload KTP
      let ktpFileId = null
      if (data.fotoKtp.length > 0) {
        const ktpRes = await pengaduanService.uploadKtp(data.fotoKtp[0])
        ktpFileId = ktpRes.id
      }

      // 2. Upload bukti files
      let buktiFileIds = []
      if (data.buktiFIles.length > 0) {
        const buktiRes = await pengaduanService.uploadBukti(data.buktiFIles)
        buktiFileIds = buktiRes.map(f => f.id)
      }

      // 3. Find kota ID from selection
      const selectedKota = kotaList.find(k => k.nama === data.kotaKejadian)

      // 4. Submit pengaduan
      const result = await pengaduanService.submit({
        kategori_id: data.kategori_id,
        tipe_pelaporan: data.tipePelaporan,
        nomor_tiket_lama: data.nomorTiketLama || undefined,
        email: data.email,
        nama_lengkap: data.namaLengkap,
        alamat: data.alamat,
        no_hp: data.noHp,
        nama_terlapor: data.namaTerlapor,
        lokasi_kejadian: data.lokasiKejadian,
        kota_kabupaten_id: selectedKota?.id,
        kota_kabupaten_text: data.kotaKejadian,
        tanggal_kejadian: data.tanggalKejadian,
        uraian_kejadian: data.uraianKejadian,
        ktp_file_id: ktpFileId,
        bukti_file_ids: buktiFileIds,
      })

      setTicketNumber(result.nomor_tiket)
      setSubmitted(true)
      topRef.current?.scrollIntoView({ behavior: 'smooth' })
    } catch (err) {
      const msg = err.response?.data?.message || 'Gagal mengirim laporan. Coba lagi.'
      alert(msg)
    } finally {
      setLoading(false)
    }
  }

  // Get selected kategori object
  const selectedKategori = kategoriList.find(k => k.id === data.kategori_id)

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 transition-colors duration-300" ref={topRef}>
      {/* Header */}
      <header className="sticky top-0 z-40 bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl border-b border-slate-200 dark:border-slate-800 shadow-sm">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <a href="/" className="inline-flex items-center gap-1.5 text-sm text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors">
              <ChevronLeft className="w-4 h-4" /><span className="hidden sm:inline">Beranda</span>
            </a>
            <div className="w-px h-5 bg-slate-200 dark:bg-slate-700" />
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center">
                <Shield className="w-4 h-4 text-white" />
              </div>
              <div className="leading-tight">
                <div className="text-sm font-bold text-slate-900 dark:text-white font-display">Form Pengaduan</div>
                <div className="text-[10px] text-slate-400">WBS BKKBN Sumsel</div>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-50 dark:bg-emerald-950 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-400 text-xs font-medium">
              <Lock className="w-3 h-3" /> Aman & Anonim
            </div>
            <button onClick={toggle} className="w-9 h-9 rounded-lg flex items-center justify-center text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
              {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 sm:px-6 py-10">
        {submitted ? (
          <SuccessView ticketNumber={ticketNumber} />
        ) : (
          <>
            <div className="text-center mb-10">
              <h1 className="text-2xl sm:text-3xl font-bold font-display text-slate-900 dark:text-white mb-2">Formulir Pengaduan WBS</h1>
              <p className="text-slate-500 dark:text-slate-400 text-sm max-w-md mx-auto leading-relaxed">
                Sampaikan laporan Anda dengan lengkap dan jujur.
              </p>
            </div>

            <div className="mb-10"><StepIndicator current={step} /></div>

            <motion.div key={step} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.3 }}
              className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
              {/* Section header */}
              <div className="px-6 sm:px-8 py-5 border-b border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 flex items-center gap-3">
                {(() => {
                  const s = STEPS[step - 1]; const Icon = s.icon
                  return (<>
                    <div className="w-9 h-9 rounded-xl bg-indigo-100 dark:bg-indigo-900 flex items-center justify-center"><Icon className="w-4.5 h-4.5 text-indigo-600 dark:text-indigo-400" /></div>
                    <div>
                      <div className="text-sm font-bold text-slate-900 dark:text-white">
                        {step === 1 && 'Kategori & Tipe Pengaduan'}{step === 2 && 'Data Diri Pelapor'}{step === 3 && 'Detail Laporan'}{step === 4 && 'Ringkasan & Konfirmasi'}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">Langkah {step} dari {STEPS.length}</div>
                    </div>
                  </>)
                })()}
              </div>

              {/* Form content */}
              <div className="px-6 sm:px-8 py-8 space-y-6">
                {/* STEP 1 */}
                {step === 1 && (<>
                  <div className="flex items-start gap-3 p-4 rounded-xl bg-indigo-50 dark:bg-indigo-950/50 border border-indigo-200 dark:border-indigo-800">
                    <Info className="w-5 h-5 text-indigo-600 dark:text-indigo-400 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="text-sm font-semibold text-indigo-800 dark:text-indigo-200 mb-1">Pilih Kategori Pengaduan</p>
                      <p className="text-xs text-indigo-600/80 dark:text-indigo-400/80 leading-relaxed">Pilih satu kategori yang paling sesuai.</p>
                    </div>
                  </div>
                  <div>
                    <Label required>Kategori Pelanggaran</Label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {kategoriList.map((kat) => {
                        const selected = data.kategori_id === kat.id
                        return (
                          <motion.button key={kat.id} type="button" whileHover={{ y: -2 }} whileTap={{ scale: 0.99 }}
                            onClick={() => onChange('kategori_id', kat.id)}
                            className={cn('relative text-left p-4 rounded-xl border-2 transition-all duration-200',
                              selected ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-900 ring-2 ring-indigo-500/30' : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-slate-300'
                            )}>
                            <div className="flex items-start gap-3">
                              <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0" style={{ backgroundColor: kat.warna + '20' }}>
                                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: kat.warna }} />
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className={cn('text-sm font-semibold mb-0.5', selected ? 'text-slate-900 dark:text-white' : 'text-slate-700 dark:text-slate-300')}>{kat.nama}</p>
                              </div>
                              {selected && <CheckCircle2 className="w-5 h-5 text-indigo-600 dark:text-indigo-400 flex-shrink-0" />}
                            </div>
                          </motion.button>
                        )
                      })}
                    </div>
                    {errors.kategori_id && <p className="flex items-center gap-1.5 mt-2 text-xs text-rose-600"><AlertCircle className="w-3.5 h-3.5" /> {errors.kategori_id}</p>}
                  </div>
                  <div>
                    <Label required>Tipe Pelaporan</Label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {[{ id: 'baru', label: 'Pengaduan Baru', icon: Plus, desc: 'Pengaduan pertama kali.' },
                        { id: 'lama', label: 'Pengaduan Lama', icon: RotateCcw, desc: 'Lanjutan dari laporan yang sudah ada.' }].map(({ id, label, icon: Icon, desc }) => {
                        const selected = data.tipePelaporan === id
                        return (
                          <motion.button key={id} type="button" whileHover={{ y: -2 }} onClick={() => onChange('tipePelaporan', id)}
                            className={cn('text-left p-4 rounded-xl border-2 transition-all duration-200',
                              selected ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-900/40 ring-2 ring-indigo-500/20' : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900'
                            )}>
                            <div className="flex items-start gap-3">
                              <div className={cn('w-9 h-9 rounded-xl flex items-center justify-center', selected ? 'bg-indigo-100 dark:bg-indigo-900' : 'bg-slate-100 dark:bg-slate-800')}>
                                <Icon className={cn('w-4 h-4', selected ? 'text-indigo-600' : 'text-slate-500')} />
                              </div>
                              <div><p className="text-sm font-semibold mb-0.5">{label}</p><p className="text-xs text-slate-500">{desc}</p></div>
                            </div>
                          </motion.button>
                        )
                      })}
                    </div>
                    {errors.tipePelaporan && <p className="flex items-center gap-1.5 mt-2 text-xs text-rose-600"><AlertCircle className="w-3.5 h-3.5" /> {errors.tipePelaporan}</p>}
                    <AnimatePresence>
                      {data.tipePelaporan === 'lama' && (
                        <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="mt-4">
                          <FieldWrap error={errors.nomorTiketLama}>
                            <Label>Nomor Tiket Laporan Sebelumnya</Label>
                            <Input icon={Hash} placeholder="Contoh: WBS-2024-1042" value={data.nomorTiketLama} onChange={e => onChange('nomorTiketLama', e.target.value)} />
                          </FieldWrap>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </>)}

                {/* STEP 2 */}
                {step === 2 && (<>
                  <div className="flex items-start gap-3 p-4 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800">
                    <Lock className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="text-sm font-semibold text-amber-800 dark:text-amber-200 mb-1">Kerahasiaan Identitas Terjamin</p>
                      <p className="text-xs text-amber-700/80 dark:text-amber-400/80">Data pribadi Anda bersifat <strong>rahasia</strong>.</p>
                    </div>
                  </div>
                  <FieldWrap error={errors.email}><Label required>Email Aktif</Label><Input icon={Mail} type="email" placeholder="contoh@email.com" value={data.email} onChange={e => onChange('email', e.target.value)} error={errors.email} /></FieldWrap>
                  <FieldWrap error={errors.namaLengkap}><Label required>Nama Lengkap</Label><Input icon={User} placeholder="Sesuai KTP" value={data.namaLengkap} onChange={e => onChange('namaLengkap', e.target.value)} error={errors.namaLengkap} /></FieldWrap>
                  <FieldWrap error={errors.alamat}><Label required>Alamat Lengkap</Label><Textarea rows={3} placeholder="Alamat sesuai KTP" value={data.alamat} onChange={e => onChange('alamat', e.target.value)} error={errors.alamat} /></FieldWrap>
                  <div><Label required>Foto KTP</Label>
                    <FileUpload accept={ACCEPT_KTP} hint="JPG, PNG atau PDF. Maks. 10 MB." files={data.fotoKtp} onChange={files => onChange('fotoKtp', files)} error={errors.fotoKtp} />
                    {errors.fotoKtp && <p className="flex items-center gap-1.5 mt-1.5 text-xs text-rose-600"><AlertCircle className="w-3.5 h-3.5" /> {errors.fotoKtp}</p>}
                  </div>
                  <FieldWrap error={errors.noHp}><Label required>Nomor HP / WhatsApp</Label><Input icon={Phone} type="tel" placeholder="08123456789" value={data.noHp} onChange={e => onChange('noHp', e.target.value)} error={errors.noHp} /></FieldWrap>
                </>)}

                {/* STEP 3 */}
                {step === 3 && (<>
                  <FieldWrap error={errors.namaTerlapor}><Label required>Nama Terlapor</Label><Input icon={User} placeholder="Nama orang/pihak yang dilaporkan" value={data.namaTerlapor} onChange={e => onChange('namaTerlapor', e.target.value)} error={errors.namaTerlapor} /></FieldWrap>
                  <FieldWrap error={errors.lokasiKejadian}><Label required>Lokasi Kejadian</Label><Input icon={MapPin} placeholder="Nama tempat / lokasi spesifik" value={data.lokasiKejadian} onChange={e => onChange('lokasiKejadian', e.target.value)} error={errors.lokasiKejadian} /></FieldWrap>
                  <FieldWrap error={errors.kotaKejadian}>
                    <Label required>Kota / Kabupaten</Label>
                    <Select icon={Building2} value={data.kotaKejadian} onChange={e => onChange('kotaKejadian', e.target.value)} error={errors.kotaKejadian}>
                      <option value="">-- Pilih Kota / Kabupaten --</option>
                      {kotaList.map(k => <option key={k.id} value={k.nama}>{k.nama}</option>)}
                    </Select>
                  </FieldWrap>
                  <FieldWrap error={errors.tanggalKejadian}><Label required>Tanggal Kejadian</Label><Input icon={Calendar} type="date" value={data.tanggalKejadian} onChange={e => onChange('tanggalKejadian', e.target.value)} error={errors.tanggalKejadian} max={new Date().toISOString().split('T')[0]} /></FieldWrap>
                  <FieldWrap error={errors.uraianKejadian}>
                    <Label required>Uraian Kejadian</Label>
                    <Textarea rows={6} placeholder="Jelaskan secara rinci kejadian yang Anda ketahui..." value={data.uraianKejadian} onChange={e => onChange('uraianKejadian', e.target.value)} error={errors.uraianKejadian} />
                    <div className="flex items-center justify-between mt-1.5">
                      <p className="text-xs text-slate-400">Sertakan informasi selengkap mungkin.</p>
                      <span className={cn('text-xs', data.uraianKejadian.length < 50 ? 'text-slate-400' : 'text-indigo-500')}>{data.uraianKejadian.length} karakter</span>
                    </div>
                  </FieldWrap>
                  <div>
                    <Label>Bukti Kejadian (Opsional)</Label>
                    <FileUpload accept={ACCEPT_BUKTI} hint={`Maks. ${MAX_BUKTI} file @ ${MAX_FILE_MB} MB.`} multiple maxFiles={MAX_BUKTI}
                      files={data.buktiFIles} onChange={files => onChange('buktiFIles', files)} />
                  </div>
                </>)}

                {/* STEP 4 — Konfirmasi */}
                {step === 4 && (<>
                  <div className="flex items-start gap-3 p-4 rounded-xl bg-indigo-50 dark:bg-indigo-950/50 border border-indigo-200 dark:border-indigo-800">
                    <Eye className="w-5 h-5 text-indigo-600 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="text-sm font-semibold text-indigo-800 dark:text-indigo-200 mb-0.5">Periksa Kembali</p>
                      <p className="text-xs text-indigo-600/80">Pastikan semua informasi sudah benar. Laporan yang sudah dikirim tidak dapat diubah.</p>
                    </div>
                  </div>

                  {/* Summary cards */}
                  {[
                    { title: 'Kategori & Tipe', icon: ClipboardList, rows: [
                      ['Kategori', selectedKategori?.nama || '-'],
                      ['Tipe', data.tipePelaporan === 'baru' ? 'Pengaduan Baru' : 'Pengaduan Lama'],
                      ...(data.tipePelaporan === 'lama' ? [['Tiket Lama', data.nomorTiketLama]] : []),
                    ]},
                    { title: 'Data Pelapor', icon: User, rows: [
                      ['Email', data.email], ['Nama', data.namaLengkap], ['Alamat', data.alamat],
                      ['No. HP', data.noHp], ['KTP', data.fotoKtp[0]?.name || '-'],
                    ]},
                    { title: 'Data Laporan', icon: FileText, rows: [
                      ['Terlapor', data.namaTerlapor], ['Lokasi', data.lokasiKejadian],
                      ['Kota/Kab', data.kotaKejadian], ['Tanggal', data.tanggalKejadian],
                    ]},
                  ].map(section => (
                    <div key={section.title} className="rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden">
                      <div className="px-4 py-3 bg-slate-50 dark:bg-slate-800 flex items-center gap-2">
                        <section.icon className="w-4 h-4 text-slate-500" />
                        <span className="text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider">{section.title}</span>
                      </div>
                      <div className="px-4 divide-y divide-slate-100 dark:divide-slate-800">
                        {section.rows.map(([label, val]) => val ? (
                          <div key={label} className="flex flex-col sm:flex-row sm:items-start gap-0.5 sm:gap-3 py-3">
                            <span className="text-xs text-slate-500 sm:w-32 flex-shrink-0 font-medium">{label}</span>
                            <span className="text-sm text-slate-800 dark:text-slate-200 flex-1">{val}</span>
                          </div>
                        ) : null)}
                      </div>
                    </div>
                  ))}

                  {/* Uraian */}
                  <div className="rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden">
                    <div className="px-4 py-3 bg-slate-50 dark:bg-slate-800"><span className="text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider">Uraian Kejadian</span></div>
                    <p className="px-4 py-3 text-sm text-slate-800 dark:text-slate-200 leading-relaxed whitespace-pre-wrap">{data.uraianKejadian}</p>
                  </div>

                  {data.buktiFIles.length > 0 && (
                    <div className="rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden">
                      <div className="px-4 py-3 bg-slate-50 dark:bg-slate-800"><span className="text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider">Bukti ({data.buktiFIles.length} file)</span></div>
                      <div className="px-4 py-3 flex flex-wrap gap-2">
                        {data.buktiFIles.map((f, i) => <span key={i} className="text-xs px-2 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 font-mono">{f.name}</span>)}
                      </div>
                    </div>
                  )}

                  <div className="flex items-start gap-3 p-4 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
                    <input type="checkbox" id="disclaimer" className="mt-0.5 w-4 h-4 accent-indigo-600 cursor-pointer" />
                    <label htmlFor="disclaimer" className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed cursor-pointer">
                      Saya menyatakan bahwa informasi yang saya sampaikan adalah <strong>benar dan dapat dipertanggungjawabkan</strong>.
                    </label>
                  </div>
                </>)}
              </div>

              {/* Navigation */}
              <div className="px-6 sm:px-8 py-5 border-t border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 flex items-center justify-between gap-3">
                <button type="button" onClick={prev} disabled={step === 1}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-600 dark:text-slate-400 hover:bg-white dark:hover:bg-slate-900 transition-all disabled:opacity-30 disabled:cursor-not-allowed">
                  <ChevronLeft className="w-4 h-4" /> Sebelumnya
                </button>
                <div className="text-xs text-slate-400">{step} / {STEPS.length}</div>
                {step < 4 ? (
                  <button type="button" onClick={next}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white text-sm font-semibold hover:from-indigo-700 hover:to-violet-700 transition-all shadow-md shadow-indigo-500/20">
                    Selanjutnya <ChevronRight className="w-4 h-4" />
                  </button>
                ) : (
                  <button type="button" onClick={submit} disabled={loading}
                    className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white text-sm font-semibold transition-all shadow-md shadow-indigo-500/20 disabled:opacity-60">
                    {loading ? <><Loader2 className="w-4 h-4 animate-spin" /> Mengirim...</> : <><Send className="w-4 h-4" /> Kirim Laporan</>}
                  </button>
                )}
              </div>
            </motion.div>

            <div className="mt-6 flex items-center justify-center gap-2 text-xs text-slate-400">
              <Lock className="w-3.5 h-3.5" /> Data Anda dienkripsi dan dijaga kerahasiaannya
            </div>
          </>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 mt-16">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center"><Shield className="w-4 h-4 text-white" /></div>
              <div className="leading-tight"><div className="text-sm font-bold text-slate-900 dark:text-white">WBS BKKBN Sumsel</div><div className="text-xs text-slate-400">Sistem Whistle Blowing</div></div>
            </div>
            <div className="text-xs text-slate-400 flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" /> © {new Date().getFullYear()} BKKBN Provinsi Sumatera Selatan
            </div>
          </div>
        </div>
      </footer>

      {showDisclaimer && <DisclaimerPopup onAccept={() => setShowDisclaimer(false)} onDecline={() => window.location.href = '/'} />}
    </div>
  )
}
