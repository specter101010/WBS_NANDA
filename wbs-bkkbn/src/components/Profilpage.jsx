import { useState, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  User, Mail, Phone, MapPin, Lock, Eye, EyeOff,
  Camera, Save, CheckCircle2, AlertCircle, Shield,
  Bell, Monitor, Smartphone, LogOut, Trash2, Key,
  Clock, Activity, ChevronRight, Edit3, Upload,
  AlertTriangle, RefreshCw, Loader2, Copy, Check,
  Globe, Moon, Sun, ToggleLeft, ToggleRight,ShieldCheck ,
} from 'lucide-react'
import { useDarkMode } from '@/hooks/useDarkMode'
import { cn } from '@/lib/utils'

// ─── DUMMY DATA ───────────────────────────────────────────────────────────────

const INITIAL_PROFILE = {
  nama:       'Drs. Ahmad Fauzan, M.Si',
  nip:        '197805152003121002',
  jabatan:    'Kepala Bidang Advokasi dan KIE',
  unitKerja:  'BKKBN Provinsi Sumatera Selatan',
  email:      'ahmad.fauzan@bkkbn.go.id',
  emailAlt:   'a.fauzan@gmail.com',
  noHp:       '081234567890',
  alamat:     'Jl. Demang Lebar Daun No.2, Palembang, Sumatera Selatan',
  role:       'Super Admin',
  avatar:     null,
  lastLogin:  '2024-11-14 08:32 WIB',
  joinDate:   'Maret 2022',
}

const ACTIVITY_LOG = [
  { aksi: 'Login ke sistem',              waktu: '14 Nov 2024, 08:32', ip: '103.12.xx.xx', device: 'Chrome / Windows' },
  { aksi: 'Ubah status laporan WBS-1042', waktu: '13 Nov 2024, 14:20', ip: '103.12.xx.xx', device: 'Chrome / Windows' },
  { aksi: 'Export rekap laporan',         waktu: '13 Nov 2024, 11:05', ip: '103.12.xx.xx', device: 'Chrome / Windows' },
  { aksi: 'Tambah pengguna baru',         waktu: '12 Nov 2024, 09:48', ip: '103.12.xx.xx', device: 'Firefox / MacOS' },
  { aksi: 'Login ke sistem',              waktu: '12 Nov 2024, 09:45', ip: '103.12.xx.xx', device: 'Firefox / MacOS' },
]

const SESSIONS = [
  { device: 'Chrome / Windows 11', lokasi: 'Palembang, ID', waktu: 'Aktif sekarang',  current: true  },
  { device: 'Safari / iPhone 15',  lokasi: 'Palembang, ID', waktu: '2 jam lalu',      current: false },
  { device: 'Firefox / MacOS',     lokasi: 'Jakarta, ID',   waktu: '1 hari lalu',     current: false },
]

const NOTIF_SETTINGS = [
  { id: 'laporan_baru',    label: 'Laporan pengaduan baru masuk',       sub: 'Notifikasi setiap ada laporan baru',        val: true  },
  { id: 'status_update',  label: 'Pembaruan status laporan',            sub: 'Notifikasi saat status laporan berubah',    val: true  },
  { id: 'verifikasi',     label: 'Laporan perlu verifikasi',            sub: 'Pengingat laporan yang menunggu verifikasi',val: true  },
  { id: 'laporan_selesai',label: 'Laporan selesai',                     sub: 'Notifikasi saat laporan ditutup',           val: false },
  { id: 'pengguna_baru',  label: 'Pengguna baru terdaftar',             sub: 'Notifikasi tambah akun baru (Super Admin)', val: true  },
  { id: 'email_digest',   label: 'Ringkasan email harian',              sub: 'Kirim ringkasan ke email setiap pagi',      val: false },
]

// ─── HELPERS ─────────────────────────────────────────────────────────────────

const TABS = [
  { id: 'profil',   label: 'Profil',         icon: User    },
  { id: 'keamanan',label: 'Keamanan',        icon: Lock    },
  { id: 'notifksi', label: 'Notifikasi',     icon: Bell    },
  { id: 'sesi',     label: 'Sesi & Aktivitas',icon: Activity},
]

function Label({ children, required }) {
  return (
    <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1.5">
      {children} {required && <span className="text-rose-500">*</span>}
    </label>
  )
}

function Input({ icon: Icon, type = 'text', error, right, className, ...props }) {
  return (
    <div className="relative">
      {Icon && <Icon className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />}
      <input
        type={type} {...props}
        className={cn(
          'w-full py-2.5 rounded-xl border text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder:text-slate-400 outline-none transition-all duration-200',
          'focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/15',
          'hover:border-slate-300 dark:hover:border-slate-600',
          error ? 'border-rose-400 ring-2 ring-rose-400/15' : 'border-slate-200 dark:border-slate-700',
          Icon ? 'pl-10' : 'pl-4',
          right ? 'pr-11' : 'pr-4',
          className,
        )}
      />
      {right && <div className="absolute right-3 top-1/2 -translate-y-1/2">{right}</div>}
    </div>
  )
}

function Textarea({ error, ...props }) {
  return (
    <textarea {...props}
      className={cn(
        'w-full px-4 py-2.5 rounded-xl border text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder:text-slate-400 outline-none transition-all duration-200 resize-none',
        'focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/15',
        'hover:border-slate-300 dark:hover:border-slate-600',
        error ? 'border-rose-400' : 'border-slate-200 dark:border-slate-700',
      )}
    />
  )
}

function Toggle({ checked, onChange }) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className={cn(
        'relative w-10 h-5.5 h-[22px] rounded-full transition-all duration-300 flex-shrink-0',
        checked ? 'bg-indigo-600' : 'bg-slate-200 dark:bg-slate-700',
      )}
    >
      <motion.div
        animate={{ x: checked ? 20 : 2 }}
        transition={{ type: 'spring', stiffness: 400, damping: 28 }}
        className="absolute top-[3px] w-4 h-4 bg-white rounded-full shadow-sm"
      />
    </button>
  )
}

function Toast({ msg, type = 'success', onDone }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: -16, scale: 0.95 }}
      animate={{ opacity: 1, y: 0,   scale: 1     }}
      exit={{   opacity: 0, y: -16, scale: 0.95   }}
      onAnimationComplete={() => setTimeout(onDone, 2200)}
      className={cn(
        'fixed top-5 right-5 z-50 flex items-center gap-3 px-4 py-3 rounded-2xl shadow-xl border text-sm font-medium',
        type === 'success'
          ? 'bg-emerald-50 dark:bg-emerald-950 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200'
          : 'bg-rose-50 dark:bg-rose-950 border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-200',
      )}
    >
      {type === 'success'
        ? <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 flex-shrink-0" />
        : <AlertCircle  className="w-4 h-4 text-rose-600   dark:text-rose-400   flex-shrink-0" />}
      {msg}
    </motion.div>
  )
}

// ─── AVATAR UPLOAD ────────────────────────────────────────────────────────────

function AvatarSection({ profile, onAvatarChange }) {
  const fileRef = useRef()
  const [preview, setPreview] = useState(null)
  const [dragging, setDragging] = useState(false)

  const handle = (file) => {
    if (!file || !file.type.startsWith('image/')) return
    const url = URL.createObjectURL(file)
    setPreview(url)
    onAvatarChange(url)
  }

  return (
    <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6 p-5 rounded-2xl bg-gradient-to-r from-indigo-50 to-violet-50 dark:from-indigo-950/50 dark:to-violet-950/50 border border-indigo-100 dark:border-indigo-900">
      {/* Avatar */}
      <div className="relative flex-shrink-0">
        <div
          onDragOver={e => { e.preventDefault(); setDragging(true) }}
          onDragLeave={() => setDragging(false)}
          onDrop={e => { e.preventDefault(); setDragging(false); handle(e.dataTransfer.files[0]) }}
          className={cn('w-20 h-20 rounded-2xl overflow-hidden border-2 transition-all', dragging ? 'border-indigo-500 scale-105' : 'border-white dark:border-slate-800 shadow-lg')}
        >
          {preview ? (
            <img src={preview} alt="avatar" className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-indigo-400 to-violet-500 flex items-center justify-center text-2xl font-bold text-white font-display">
              {profile.nama.split(' ').map(w => w[0]).join('').slice(0, 2)}
            </div>
          )}
        </div>
        <button
          onClick={() => fileRef.current?.click()}
          className="absolute -bottom-1.5 -right-1.5 w-7 h-7 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white flex items-center justify-center shadow-md transition-colors"
        >
          <Camera className="w-3.5 h-3.5" />
        </button>
        <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={e => handle(e.target.files[0])} />
      </div>

      {/* Info */}
      <div className="flex-1">
        <h3 className="font-bold text-slate-900 dark:text-white font-display">{profile.nama}</h3>
        <p className="text-sm text-indigo-600 dark:text-indigo-400 font-medium mt-0.5">{profile.role}</p>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{profile.jabatan} · {profile.unitKerja}</p>
        <div className="flex items-center gap-3 mt-3">
          <button onClick={() => fileRef.current?.click()} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold transition-colors">
            <Upload className="w-3 h-3" /> Unggah Foto
          </button>
          {preview && (
            <button onClick={() => { setPreview(null); onAvatarChange(null) }} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-600 dark:text-slate-400 hover:bg-white dark:hover:bg-slate-900 transition-colors">
              <Trash2 className="w-3 h-3" /> Hapus
            </button>
          )}
        </div>
        <p className="text-[10px] text-slate-400 mt-2">JPG, PNG, atau GIF. Maks. 5 MB. Rasio 1:1 disarankan.</p>
      </div>

      {/* Meta */}
      <div className="hidden lg:flex flex-col gap-2 text-right">
        <div className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">Info Akun</div>
        <div className="text-xs text-slate-500 dark:text-slate-400">Bergabung: <span className="font-semibold text-slate-700 dark:text-slate-300">{profile.joinDate}</span></div>
        <div className="text-xs text-slate-500 dark:text-slate-400">Login terakhir:</div>
        <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">{profile.lastLogin}</div>
      </div>
    </div>
  )
}

// ─── TAB: PROFIL ──────────────────────────────────────────────────────────────

function TabProfil({ profile, onSave }) {
  const [form, setForm] = useState({ ...profile })
  const [saving, setSaving] = useState(false)

  const set = (k, v) => setForm(p => ({ ...p, [k]: v }))

  const handleSave = async () => {
    setSaving(true)
    await new Promise(r => setTimeout(r, 1000))
    onSave(form)
    setSaving(false)
  }

  return (
    <div className="space-y-6">
      <AvatarSection profile={form} onAvatarChange={url => set('avatar', url)} />

      {/* Data diri */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 p-5">
        <h4 className="font-bold text-sm text-slate-900 dark:text-white font-display mb-5 flex items-center gap-2">
          <User className="w-4 h-4 text-indigo-500" /> Data Diri
        </h4>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <Label required>Nama Lengkap</Label>
            <Input icon={User} value={form.nama} onChange={e => set('nama', e.target.value)} placeholder="Nama lengkap beserta gelar" />
          </div>
          <div>
            <Label required>NIP</Label>
            <Input value={form.nip} onChange={e => set('nip', e.target.value)} placeholder="18 digit NIP" className="font-mono" />
          </div>
          <div>
            <Label>Jabatan</Label>
            <Input value={form.jabatan} onChange={e => set('jabatan', e.target.value)} placeholder="Jabatan struktural" />
          </div>
          <div className="sm:col-span-2">
            <Label>Unit Kerja</Label>
            <Input value={form.unitKerja} onChange={e => set('unitKerja', e.target.value)} />
          </div>
        </div>
      </div>

      {/* Kontak */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 p-5">
        <h4 className="font-bold text-sm text-slate-900 dark:text-white font-display mb-5 flex items-center gap-2">
          <Mail className="w-4 h-4 text-indigo-500" /> Informasi Kontak
        </h4>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <Label required>Email Utama</Label>
            <Input icon={Mail} type="email" value={form.email} onChange={e => set('email', e.target.value)} placeholder="email@bkkbn.go.id" />
            <p className="text-[10px] text-slate-400 mt-1">Digunakan untuk login dan notifikasi sistem</p>
          </div>
          <div>
            <Label>Email Alternatif</Label>
            <Input icon={Mail} type="email" value={form.emailAlt} onChange={e => set('emailAlt', e.target.value)} placeholder="email alternatif (opsional)" />
          </div>
          <div>
            <Label required>No. HP / WhatsApp</Label>
            <Input icon={Phone} type="tel" value={form.noHp} onChange={e => set('noHp', e.target.value)} placeholder="08xxxxxxxxxx" />
          </div>
          <div className="sm:col-span-2">
            <Label>Alamat</Label>
            <Textarea rows={2} value={form.alamat} onChange={e => set('alamat', e.target.value)} placeholder="Alamat lengkap" />
          </div>
        </div>
      </div>

      {/* Role info — readonly */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 p-5">
        <h4 className="font-bold text-sm text-slate-900 dark:text-white font-display mb-4 flex items-center gap-2">
          <Shield className="w-4 h-4 text-indigo-500" /> Role & Akses
        </h4>
        <div className="flex items-center gap-4 p-4 rounded-xl bg-violet-50 dark:bg-violet-950/40 border border-violet-200 dark:border-violet-800">
          <div className="w-10 h-10 rounded-xl bg-violet-100 dark:bg-violet-900 flex items-center justify-center flex-shrink-0">
            <Shield className="w-5 h-5 text-violet-600 dark:text-violet-400" />
          </div>
          <div className="flex-1">
            <p className="font-semibold text-sm text-violet-800 dark:text-violet-200">{form.role}</p>
            <p className="text-xs text-violet-600/80 dark:text-violet-400/80 mt-0.5">Akses penuh ke seluruh fitur sistem termasuk manajemen pengguna, kategori, dan hero image</p>
          </div>
          <span className="text-[10px] font-bold text-violet-500 dark:text-violet-400 bg-violet-100 dark:bg-violet-900 px-2 py-1 rounded-full">READONLY</span>
        </div>
      </div>

      {/* Save */}
      <div className="flex justify-end gap-3">
        <button onClick={() => setForm({ ...profile })} className="px-5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors">
          Batalkan
        </button>
        <button onClick={handleSave} disabled={saving}
          className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold transition-all shadow-md shadow-indigo-500/20 disabled:opacity-50"
        >
          {saving ? <><Loader2 className="w-4 h-4 animate-spin" /> Menyimpan...</> : <><Save className="w-4 h-4" /> Simpan Profil</>}
        </button>
      </div>
    </div>
  )
}

// ─── TAB: KEAMANAN ────────────────────────────────────────────────────────────

function TabKeamanan({ onToast }) {
  const [form, setForm]     = useState({ lama: '', baru: '', konfirmasi: '' })
  const [show, setShow]     = useState({ lama: false, baru: false, konfirmasi: false })
  const [saving, setSaving] = useState(false)
  const [errors, setErrors] = useState({})
  const [copied, setCopied] = useState(false)
  const [show2FA, setShow2FA] = useState(false)

  const set = (k, v) => { setForm(p => ({ ...p, [k]: v })); setErrors(p => ({ ...p, [k]: '' })) }
  const toggleShow = k => setShow(p => ({ ...p, [k]: !p[k] }))

  const getStrength = (pwd) => {
    let s = 0
    if (pwd.length >= 8) s++
    if (/[A-Z]/.test(pwd)) s++
    if (/[0-9]/.test(pwd)) s++
    if (/[^A-Za-z0-9]/.test(pwd)) s++
    return s
  }

  const strength = getStrength(form.baru)
  const strengthLabel = ['', 'Lemah', 'Cukup', 'Kuat', 'Sangat Kuat'][strength]
  const strengthColor = ['', 'bg-rose-500', 'bg-amber-500', 'bg-indigo-500', 'bg-emerald-500'][strength]

  const handleSave = async () => {
    const e = {}
    if (!form.lama) e.lama = 'Kata sandi lama wajib diisi'
    if (!form.baru || form.baru.length < 8) e.baru = 'Minimal 8 karakter'
    if (form.baru !== form.konfirmasi) e.konfirmasi = 'Kata sandi tidak cocok'
    setErrors(e)
    if (Object.keys(e).length) return
    setSaving(true)
    await new Promise(r => setTimeout(r, 1100))
    setSaving(false)
    setForm({ lama: '', baru: '', konfirmasi: '' })
    onToast('Kata sandi berhasil diperbarui')
  }

  const copyApiKey = () => {
    navigator.clipboard.writeText('sk-wbs-xxxxxxxxxxxxxxxxxxxxxx').catch(() => {})
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const PasswordInput = ({ field, placeholder }) => (
    <div className="relative">
      <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
      <input
        type={show[field] ? 'text' : 'password'}
        value={form[field]}
        onChange={e => set(field, e.target.value)}
        placeholder={placeholder}
        className={cn(
          'w-full pl-10 pr-11 py-2.5 rounded-xl border text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder:text-slate-400 outline-none transition-all',
          'focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/15 hover:border-slate-300 dark:hover:border-slate-600',
          errors[field] ? 'border-rose-400 ring-2 ring-rose-400/15' : 'border-slate-200 dark:border-slate-700',
        )}
      />
      <button type="button" onClick={() => toggleShow(field)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors">
        {show[field] ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
      </button>
      {errors[field] && <p className="text-xs text-rose-500 mt-1 flex items-center gap-1"><AlertCircle className="w-3 h-3" />{errors[field]}</p>}
    </div>
  )

  return (
    <div className="space-y-5">

      {/* Ganti password */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 p-5">
        <h4 className="font-bold text-sm text-slate-900 dark:text-white font-display mb-5 flex items-center gap-2">
          <Key className="w-4 h-4 text-indigo-500" /> Ubah Kata Sandi
        </h4>
        <div className="space-y-4 max-w-md">
          <div>
            <Label>Kata Sandi Saat Ini</Label>
            <PasswordInput field="lama" placeholder="Masukkan kata sandi lama" />
          </div>
          <div>
            <Label>Kata Sandi Baru</Label>
            <PasswordInput field="baru" placeholder="Minimal 8 karakter" />
            {form.baru.length > 0 && (
              <div className="mt-2">
                <div className="flex gap-1 mb-1">
                  {[1,2,3,4].map(i => (
                    <motion.div key={i} animate={{ scaleX: strength >= i ? 1 : 0.1 }} className={cn('h-1 flex-1 rounded-full transition-colors', strength >= i ? strengthColor : 'bg-slate-100 dark:bg-slate-800')} />
                  ))}
                </div>
                <p className={cn('text-[10px] font-semibold', ['','text-rose-500','text-amber-500','text-indigo-500','text-emerald-500'][strength])}>
                  {strengthLabel}
                </p>
              </div>
            )}
          </div>
          <div>
            <Label>Konfirmasi Kata Sandi Baru</Label>
            <PasswordInput field="konfirmasi" placeholder="Ulangi kata sandi baru" />
          </div>

          <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 space-y-1.5">
            <p className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Syarat Kata Sandi</p>
            {[
              { label: 'Minimal 8 karakter', ok: form.baru.length >= 8 },
              { label: 'Mengandung huruf besar', ok: /[A-Z]/.test(form.baru) },
              { label: 'Mengandung angka', ok: /[0-9]/.test(form.baru) },
              { label: 'Mengandung karakter khusus (!@#$...)', ok: /[^A-Za-z0-9]/.test(form.baru) },
            ].map(({ label, ok }) => (
              <div key={label} className="flex items-center gap-2">
                {ok
                  ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 flex-shrink-0" />
                  : <div className="w-3.5 h-3.5 rounded-full border-2 border-slate-300 dark:border-slate-600 flex-shrink-0" />}
                <span className={cn('text-xs', ok ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-500 dark:text-slate-400')}>{label}</span>
              </div>
            ))}
          </div>

          <button onClick={handleSave} disabled={saving}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold transition-all disabled:opacity-50 shadow-md shadow-indigo-500/20"
          >
            {saving ? <><Loader2 className="w-4 h-4 animate-spin" />Menyimpan...</> : <><Save className="w-4 h-4" />Perbarui Kata Sandi</>}
          </button>
        </div>
      </div>

      {/* 2FA */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 p-5">
        <div className="flex items-center justify-between">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950 flex items-center justify-center flex-shrink-0">
              <ShieldCheck className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            </div>
            <div>
              <h4 className="font-bold text-sm text-slate-900 dark:text-white font-display">Autentikasi Dua Faktor (2FA)</h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 max-w-sm">Tambahkan lapisan keamanan ekstra. Setiap login akan memerlukan kode OTP dari aplikasi authenticator.</p>
              <div className="mt-2">
                {show2FA
                  ? <span className="inline-flex items-center gap-1.5 text-xs text-emerald-600 dark:text-emerald-400 font-semibold"><CheckCircle2 className="w-3.5 h-3.5" /> Aktif</span>
                  : <span className="inline-flex items-center gap-1.5 text-xs text-slate-400 font-medium"><div className="w-3.5 h-3.5 rounded-full border-2 border-slate-300 dark:border-slate-600" /> Nonaktif</span>
                }
              </div>
            </div>
          </div>
          <Toggle checked={show2FA} onChange={setShow2FA} />
        </div>

        <AnimatePresence>
          {show2FA && (
            <motion.div initial={{ opacity:0, height:0 }} animate={{ opacity:1, height:'auto' }} exit={{ opacity:0, height:0 }}
              className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800"
            >
              <div className="flex items-start gap-3 p-3 rounded-xl bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800">
                <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 flex-shrink-0 mt-0.5" />
                <p className="text-xs text-amber-700 dark:text-amber-300">Scan QR code dengan Google Authenticator atau aplikasi serupa untuk mengaktifkan 2FA.</p>
              </div>
              <button className="mt-3 inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors">
                <Key className="w-3.5 h-3.5" /> Setup Authenticator
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* API Key */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 p-5">
        <h4 className="font-bold text-sm text-slate-900 dark:text-white font-display mb-4 flex items-center gap-2">
          <Key className="w-4 h-4 text-indigo-500" /> API Key
        </h4>
        <div className="flex items-center gap-2 p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-mono text-xs text-slate-600 dark:text-slate-400">
          <span className="flex-1 truncate">sk-wbs-••••••••••••••••••••••</span>
          <button onClick={copyApiKey} className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-600 dark:text-slate-400 hover:bg-slate-50 transition-colors flex-shrink-0">
            {copied ? <><Check className="w-3 h-3 text-emerald-500" /> Copied</> : <><Copy className="w-3 h-3" /> Salin</>}
          </button>
          <button className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-indigo-50 dark:bg-indigo-950 border border-indigo-200 dark:border-indigo-800 text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:bg-indigo-100 transition-colors flex-shrink-0">
            <RefreshCw className="w-3 h-3" /> Regenerate
          </button>
        </div>
        <p className="text-[10px] text-slate-400 mt-2">API Key digunakan untuk integrasi sistem eksternal. Jangan bagikan kepada siapapun.</p>
      </div>

      {/* Danger zone */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-rose-200 dark:border-rose-900 p-5">
        <h4 className="font-bold text-sm text-rose-600 dark:text-rose-400 font-display mb-4 flex items-center gap-2">
          <AlertTriangle className="w-4 h-4" /> Zona Berbahaya
        </h4>
        <div className="flex items-center justify-between gap-4 p-4 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900">
          <div>
            <p className="text-sm font-semibold text-rose-800 dark:text-rose-200">Hapus Akun</p>
            <p className="text-xs text-rose-600/80 dark:text-rose-400/80 mt-0.5">Aksi ini permanen dan tidak dapat dibatalkan. Seluruh data akan dihapus.</p>
          </div>
          <button className="flex-shrink-0 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold transition-colors">
            <Trash2 className="w-3.5 h-3.5" /> Hapus Akun
          </button>
        </div>
      </div>
    </div>
  )
}

// ─── TAB: NOTIFIKASI ──────────────────────────────────────────────────────────

function TabNotifikasi({ onToast }) {
  const [settings, setSettings] = useState(NOTIF_SETTINGS)
  const [saving, setSaving]     = useState(false)

  const toggle = (id) => setSettings(prev => prev.map(s => s.id === id ? { ...s, val: !s.val } : s))

  const handleSave = async () => {
    setSaving(true)
    await new Promise(r => setTimeout(r, 800))
    setSaving(false)
    onToast('Pengaturan notifikasi disimpan')
  }

  return (
    <div className="space-y-5">
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 p-5">
        <h4 className="font-bold text-sm text-slate-900 dark:text-white font-display mb-5 flex items-center gap-2">
          <Bell className="w-4 h-4 text-indigo-500" /> Preferensi Notifikasi
        </h4>
        <div className="space-y-3">
          {settings.map(({ id, label, sub, val }) => (
            <div key={id} className={cn('flex items-center justify-between gap-4 p-4 rounded-xl border transition-all', val ? 'bg-indigo-50/50 dark:bg-indigo-950/30 border-indigo-200 dark:border-indigo-900' : 'bg-slate-50 dark:bg-slate-800 border-slate-100 dark:border-slate-700 hover:border-slate-200 dark:hover:border-slate-600')}>
              <div>
                <p className={cn('text-sm font-semibold', val ? 'text-slate-900 dark:text-white' : 'text-slate-600 dark:text-slate-400')}>{label}</p>
                <p className="text-xs text-slate-400 mt-0.5">{sub}</p>
              </div>
              <Toggle checked={val} onChange={() => toggle(id)} />
            </div>
          ))}
        </div>

        <div className="flex justify-end gap-3 mt-6 pt-5 border-t border-slate-100 dark:border-slate-800">
          <button onClick={() => setSettings(NOTIF_SETTINGS)} className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors">
            Reset Default
          </button>
          <button onClick={handleSave} disabled={saving}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold transition-all disabled:opacity-50 shadow-md shadow-indigo-500/20"
          >
            {saving ? <><Loader2 className="w-4 h-4 animate-spin" />Menyimpan...</> : <><Save className="w-4 h-4" />Simpan</>}
          </button>
        </div>
      </div>

      {/* Tampilan */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 p-5">
        <h4 className="font-bold text-sm text-slate-900 dark:text-white font-display mb-4 flex items-center gap-2">
          <Monitor className="w-4 h-4 text-indigo-500" /> Preferensi Tampilan
        </h4>
        <div className="space-y-3">
          {[
            { label: 'Bahasa antarmuka', val: 'Bahasa Indonesia', type: 'select', opts: ['Bahasa Indonesia','English'] },
            { label: 'Zona waktu', val: 'WIB (UTC+7)', type: 'select', opts: ['WIB (UTC+7)','WITA (UTC+8)','WIT (UTC+9)'] },
            { label: 'Format tanggal', val: 'DD/MM/YYYY', type: 'select', opts: ['DD/MM/YYYY','MM/DD/YYYY','YYYY-MM-DD'] },
          ].map(({ label, val, type, opts }) => (
            <div key={label} className="flex items-center justify-between gap-4 p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700">
              <span className="text-sm text-slate-700 dark:text-slate-300">{label}</span>
              <select defaultValue={val} className="text-xs font-medium text-indigo-600 dark:text-indigo-400 bg-transparent outline-none cursor-pointer">
                {opts.map(o => <option key={o}>{o}</option>)}
              </select>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

// ─── TAB: SESI & AKTIVITAS ───────────────────────────────────────────────────

function TabSesi({ onToast }) {
  const [sessions, setSessions] = useState(SESSIONS)

  const terminateSession = (i) => {
    setSessions(prev => prev.filter((_, idx) => idx !== i))
    onToast('Sesi berhasil diakhiri')
  }

  const terminateAll = () => {
    setSessions(prev => prev.filter(s => s.current))
    onToast('Semua sesi lain berhasil diakhiri')
  }

  return (
    <div className="space-y-5">

      {/* Sesi aktif */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 p-5">
        <div className="flex items-center justify-between mb-5">
          <h4 className="font-bold text-sm text-slate-900 dark:text-white font-display flex items-center gap-2">
            <Monitor className="w-4 h-4 text-indigo-500" /> Sesi Aktif
          </h4>
          {sessions.filter(s => !s.current).length > 0 && (
            <button onClick={terminateAll} className="text-xs text-rose-600 dark:text-rose-400 font-semibold hover:underline underline-offset-2 flex items-center gap-1">
              <LogOut className="w-3 h-3" /> Akhiri Semua Sesi Lain
            </button>
          )}
        </div>
        <div className="space-y-3">
          {sessions.map((s, i) => (
            <motion.div key={i} layout
              initial={{ opacity:0, y:6 }} animate={{ opacity:1, y:0 }}
              exit={{ opacity:0, x:-20 }}
              className={cn('flex items-center gap-4 p-4 rounded-xl border transition-all', s.current ? 'bg-indigo-50 dark:bg-indigo-950/40 border-indigo-200 dark:border-indigo-800' : 'bg-slate-50 dark:bg-slate-800 border-slate-100 dark:border-slate-700')}
            >
              <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0', s.current ? 'bg-indigo-100 dark:bg-indigo-900' : 'bg-slate-100 dark:bg-slate-700')}>
                {s.device.includes('iPhone') || s.device.includes('Android')
                  ? <Smartphone className={cn('w-5 h-5', s.current ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-500 dark:text-slate-400')} />
                  : <Monitor className={cn('w-5 h-5', s.current ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-500 dark:text-slate-400')} />}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <p className="text-sm font-semibold text-slate-800 dark:text-slate-200 truncate">{s.device}</p>
                  {s.current && <span className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400 bg-indigo-100 dark:bg-indigo-900 px-1.5 py-0.5 rounded-full flex-shrink-0">Sesi Ini</span>}
                </div>
                <div className="flex items-center gap-3 mt-0.5">
                  <span className="text-xs text-slate-400 flex items-center gap-1"><MapPin className="w-3 h-3" />{s.lokasi}</span>
                  <span className="text-xs text-slate-400 flex items-center gap-1"><Clock className="w-3 h-3" />{s.waktu}</span>
                </div>
              </div>
              {!s.current && (
                <button onClick={() => terminateSession(i)} className="flex-shrink-0 px-3 py-1.5 rounded-lg bg-rose-50 dark:bg-rose-950 border border-rose-200 dark:border-rose-800 text-rose-600 dark:text-rose-400 text-xs font-medium hover:bg-rose-100 dark:hover:bg-rose-900 transition-colors">
                  Akhiri
                </button>
              )}
            </motion.div>
          ))}
        </div>
      </div>

      {/* Log aktivitas */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 p-5">
        <h4 className="font-bold text-sm text-slate-900 dark:text-white font-display mb-5 flex items-center gap-2">
          <Activity className="w-4 h-4 text-indigo-500" /> Log Aktivitas Terakhir
        </h4>
        <div className="relative pl-6 space-y-3">
          <div className="absolute left-2.5 top-2 bottom-2 w-px bg-slate-100 dark:bg-slate-800" />
          {ACTIVITY_LOG.map((log, i) => (
            <motion.div key={i}
              initial={{ opacity:0, x:-8 }} animate={{ opacity:1, x:0 }}
              transition={{ delay: i*0.05 }}
              className="relative flex items-start gap-3"
            >
              <div className="absolute -left-3.5 top-1.5 w-2.5 h-2.5 rounded-full bg-indigo-500 border-2 border-white dark:border-slate-900" />
              <div className="flex-1 p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">{log.aksi}</p>
                  <span className="text-[10px] text-slate-400">{log.waktu}</span>
                </div>
                <div className="flex items-center gap-3 mt-1">
                  <span className="text-[10px] text-slate-400 flex items-center gap-1"><Globe className="w-3 h-3" />{log.ip}</span>
                  <span className="text-[10px] text-slate-400 flex items-center gap-1"><Monitor className="w-3 h-3" />{log.device}</span>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
        <button className="mt-4 w-full py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors">
          Lihat Semua Log
        </button>
      </div>
    </div>
  )
}

// ─── MAIN PAGE ────────────────────────────────────────────────────────────────

export default function ProfilPage() {
  const [activeTab, setActiveTab] = useState('profil')
  const [profile, setProfile]    = useState(INITIAL_PROFILE)
  const [toast, setToast]        = useState(null)

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type })
    setTimeout(() => setToast(null), 3000)
  }

  const handleSaveProfile = (updated) => {
    setProfile(updated)
    showToast('Profil berhasil diperbarui')
  }

  return (
    <div className="space-y-6">

      {/* Toast */}
      <AnimatePresence>
        {toast && <Toast msg={toast.msg} type={toast.type} onDone={() => setToast(null)} />}
      </AnimatePresence>

      {/* Header */}
      <div>
        <div className="flex items-center gap-2 mb-1">
          <div className="w-8 h-8 rounded-xl bg-indigo-100 dark:bg-indigo-950 flex items-center justify-center">
            <User className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
          </div>
          <h2 className="text-xl font-bold font-display text-slate-900 dark:text-white">Pengaturan Profil</h2>
        </div>
        <p className="text-sm text-slate-500 dark:text-slate-400 ml-10">Kelola informasi pribadi, keamanan, dan preferensi akun Anda</p>
      </div>

      {/* Tab bar */}
      <div className="flex items-center gap-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl p-1.5 overflow-x-auto">
        {TABS.map(({ id, label, icon: Icon }) => (
          <button key={id} onClick={() => setActiveTab(id)}
            className={cn(
              'flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all flex-1 justify-center',
              activeTab === id
                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-500/20'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800',
            )}
          >
            <Icon className="w-3.5 h-3.5" /> {label}
          </button>
        ))}
      </div>

      {/* Tab content */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          initial={{ opacity:0, y:10 }}
          animate={{ opacity:1, y:0 }}
          exit={{ opacity:0, y:-6 }}
          transition={{ duration:0.2 }}
        >
          {activeTab === 'profil'    && <TabProfil    profile={profile} onSave={handleSaveProfile} />}
          {activeTab === 'keamanan'  && <TabKeamanan  onToast={showToast} />}
          {activeTab === 'notifksi'  && <TabNotifikasi onToast={showToast} />}
          {activeTab === 'sesi'      && <TabSesi       onToast={showToast} />}
        </motion.div>
      </AnimatePresence>
    </div>
  )
}