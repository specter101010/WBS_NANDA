import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence, useScroll, useTransform, useInView } from 'framer-motion'
import {
  Shield, Eye, Users, BarChart2, ChevronRight, ChevronDown,
  CheckCircle2, ArrowRight, Moon, Sun, Menu, X, Star,
  FileText, Search, ClipboardCheck, Bell, Lock, TrendingUp,
  AlertTriangle, Scale, UserX, Gift, DollarSign, PhoneCall,
  Mail, MapPin, ExternalLink, Send, MessageSquare, ThumbsUp,
  HelpCircle, BookOpen, Smile, Meh, Frown, ChevronLeft,
  Activity, Award, Zap, Globe
} from 'lucide-react'
import { useDarkMode } from '@/hooks/useDarkMode'
import { cn } from '@/lib/utils'

// ─── DATA ────────────────────────────────────────────────────────────────────

const NAV_LINKS = [
  { label: 'Beranda', href: '#hero' },
  { label: 'Tentang WBS', href: '#tentang' },
  { label: 'Alur Pengaduan', href: '#alur' },
  { label: 'Informasi', href: '#informasi' },
  { label: 'FAQ', href: '#faq' },
]

const HERO_SLIDES = [
  {
    tag: 'Transparansi & Akuntabilitas',
    title: 'Laporkan Pelanggaran dengan',
    highlight: 'Aman & Terpercaya',
    sub: 'Platform pengaduan resmi BKKBN Provinsi Sumatera Selatan — anonim, terstruktur, dan ditangani langsung oleh pihak berwenang.',
    gradient: 'from-indigo-600 via-violet-600 to-purple-700',
    accent: '#818cf8',
    img: 'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?w=900&q=80&fit=crop',
  },
  {
    tag: 'Pengaduan Online 24/7',
    title: 'Sistem Terintegrasi untuk',
    highlight: 'Tata Kelola yang Baik',
    sub: 'Kelola seluruh proses pengaduan dari verifikasi, pemeriksaan, hingga tindak lanjut dalam satu platform terpadu.',
    gradient: 'from-blue-600 via-cyan-600 to-teal-600',
    accent: '#67e8f9',
    img: 'https://images.unsplash.com/photo-1450101499163-c8848c66ca85?w=900&q=80&fit=crop',
  },
  {
    tag: 'Perlindungan Pelapor',
    title: 'Identitas Anda',
    highlight: 'Dijamin Kerahasiaannya',
    sub: 'Sistem WBS dirancang dengan perlindungan data ketat. Laporkan pelanggaran tanpa khawatir identitas Anda terungkap.',
    gradient: 'from-emerald-600 via-green-600 to-teal-700',
    accent: '#6ee7b7',
    img: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=900&q=80&fit=crop',
  },
]

const STATS = [
  { icon: FileText, value: '247', label: 'Laporan Diterima', suffix: '+', color: 'text-indigo-500' },
  { icon: CheckCircle2, value: '189', label: 'Kasus Diselesaikan', suffix: '+', color: 'text-emerald-500' },
  { icon: Activity, value: '76', label: 'Tingkat Penyelesaian', suffix: '%', color: 'text-amber-500' },
  { icon: Award, value: '12', label: 'Hari Rata-rata Selesai', suffix: ' hari', color: 'text-violet-500' },
]

const ALUR_STEPS = [
  {
    icon: FileText,
    step: '01',
    title: 'Isi Formulir',
    desc: 'Lengkapi formulir pengaduan dengan informasi yang Anda ketahui secara jelas dan jujur.',
    color: 'from-indigo-500 to-violet-500',
    bg: 'bg-indigo-50 dark:bg-indigo-950',
    iconColor: 'text-indigo-600 dark:text-indigo-400',
  },
  {
    icon: Search,
    step: '02',
    title: 'Unggah Bukti',
    desc: 'Sertakan dokumen, foto, atau bukti pendukung lainnya agar laporan lebih kuat.',
    color: 'from-violet-500 to-purple-500',
    bg: 'bg-violet-50 dark:bg-violet-950',
    iconColor: 'text-violet-600 dark:text-violet-400',
  },
  {
    icon: Send,
    step: '03',
    title: 'Kirim Laporan',
    desc: 'Laporan Anda diterima dan Anda mendapatkan nomor tiket untuk pelacakan status.',
    color: 'from-purple-500 to-pink-500',
    bg: 'bg-purple-50 dark:bg-purple-950',
    iconColor: 'text-purple-600 dark:text-purple-400',
  },
  {
    icon: ClipboardCheck,
    step: '04',
    title: 'Verifikasi',
    desc: 'Tim admin memverifikasi kelengkapan dan keabsahan laporan Anda secara teliti.',
    color: 'from-pink-500 to-rose-500',
    bg: 'bg-pink-50 dark:bg-pink-950',
    iconColor: 'text-pink-600 dark:text-pink-400',
  },
  {
    icon: Eye,
    step: '05',
    title: 'Pemeriksaan',
    desc: 'Laporan terverifikasi diteruskan untuk proses pemeriksaan mendalam oleh pihak berwenang.',
    color: 'from-amber-500 to-orange-500',
    bg: 'bg-amber-50 dark:bg-amber-950',
    iconColor: 'text-amber-600 dark:text-amber-400',
  },
  {
    icon: CheckCircle2,
    step: '06',
    title: 'Tindak Lanjut',
    desc: 'Hasil pemeriksaan dan tindakan yang diambil diproses sesuai ketentuan yang berlaku.',
    color: 'from-emerald-500 to-teal-500',
    bg: 'bg-emerald-50 dark:bg-emerald-950',
    iconColor: 'text-emerald-600 dark:text-emerald-400',
  },
]

const KATEGORI = [
  { icon: Gift, label: 'Gratifikasi', desc: 'Penerimaan hadiah terkait jabatan', color: 'bg-indigo-100 dark:bg-indigo-900 text-indigo-700 dark:text-indigo-300' },
  { icon: AlertTriangle, label: 'Pungutan Liar', desc: 'Imbalan tidak resmi untuk pelayanan', color: 'bg-amber-100 dark:bg-amber-900 text-amber-700 dark:text-amber-300' },
  { icon: Scale, label: 'Benturan Kepentingan', desc: 'Konflik dalam pengambilan keputusan', color: 'bg-violet-100 dark:bg-violet-900 text-violet-700 dark:text-violet-300' },
  { icon: UserX, label: 'Disiplin ASN', desc: 'Pelanggaran aturan disiplin pegawai', color: 'bg-rose-100 dark:bg-rose-900 text-rose-700 dark:text-rose-300' },
  { icon: DollarSign, label: 'Korupsi', desc: 'Penyalahgunaan wewenang jabatan', color: 'bg-orange-100 dark:bg-orange-900 text-orange-700 dark:text-orange-300' },
  { icon: FileText, label: 'Lainnya', desc: 'Pelanggaran di luar kategori di atas', color: 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300' },
]

const FITUR = [
  { icon: Lock, title: 'Anonimitas Terjamin', desc: 'Identitas pelapor dijaga kerahasiaannya sepenuhnya oleh sistem.' },
  { icon: Zap, title: 'Proses Cepat', desc: 'Laporan ditangani dengan SLA yang jelas dan terukur.' },
  { icon: BarChart2, title: 'Dashboard Real-time', desc: 'Pemantauan status pengaduan secara langsung melalui dasbor interaktif.' },
  { icon: Users, title: 'Akses Berbasis Peran', desc: 'Pelapor, Admin, dan Super Admin memiliki akses yang sesuai kewenangannya.' },
  { icon: Bell, title: 'Notifikasi Otomatis', desc: 'Notifikasi perkembangan laporan dikirim langsung ke pelapor.' },
  { icon: Globe, title: 'Akses 24/7', desc: 'Tersedia setiap saat melalui browser, tanpa perlu instalasi aplikasi.' },
]

const INFO_WBS = [
  { q: 'Apa itu WBS?', a: 'Whistle Blowing System (WBS) adalah sistem pelaporan pelanggaran yang memungkinkan siapa saja melaporkan dugaan tindak pelanggaran di lingkungan BKKBN Provinsi Sumatera Selatan secara aman dan anonim.' },
  { q: 'Siapa yang bisa melapor?', a: 'Seluruh masyarakat, pegawai, mitra kerja, dan pihak yang mengetahui adanya dugaan pelanggaran di lingkungan BKKBN Provinsi Sumatera Selatan.' },
  { q: 'Apakah identitas saya aman?', a: 'Ya. Sistem WBS dirancang dengan perlindungan data ketat. Identitas pelapor bersifat rahasia dan tidak akan diungkapkan kepada pihak mana pun.' },
  { q: 'Bagaimana cara melacak laporan saya?', a: 'Setelah mengajukan laporan, Anda akan menerima nomor tiket unik yang dapat digunakan untuk memantau perkembangan status penanganan laporan Anda.' },
  { q: 'Berapa lama laporan diproses?', a: 'Verifikasi awal dilakukan dalam 1–3 hari kerja. Proses pemeriksaan menyeluruh bergantung pada kompleksitas kasus, rata-rata 7–14 hari kerja.' },
]

// ─── COMPONENTS ──────────────────────────────────────────────────────────────

function AnimatedCounter({ value, suffix = '', duration = 2000 }) {
  const [count, setCount] = useState(0)
  const ref = useRef(null)
  const inView = useInView(ref, { once: true })

  useEffect(() => {
    if (!inView) return
    const target = parseInt(value)
    const step = target / (duration / 16)
    let current = 0
    const timer = setInterval(() => {
      current += step
      if (current >= target) { setCount(target); clearInterval(timer) }
      else setCount(Math.floor(current))
    }, 16)
    return () => clearInterval(timer)
  }, [inView, value, duration])

  return <span ref={ref}>{count}{suffix}</span>
}

function SectionBadge({ children }) {
  return (
    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-indigo-100 dark:bg-indigo-900/50 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800 mb-4">
      <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-pulse" />
      {children}
    </span>
  )
}

// ─── NAVBAR ──────────────────────────────────────────────────────────────────

function Navbar({ isDark, onToggle }) {
  const [scrolled, setScrolled] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [active, setActive] = useState('#hero')

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const scrollTo = (href) => {
    const el = document.querySelector(href)
    if (el) el.scrollIntoView({ behavior: 'smooth' })
    setActive(href)
    setMobileOpen(false)
  }

  return (
    <motion.header
      initial={{ y: -80, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5, ease: 'easeOut' }}
      className={cn(
        'fixed top-0 left-0 right-0 z-50 transition-all duration-300 ',
        scrolled
          ? 'bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border-b border-slate-200/80 dark:border-slate-700/80 shadow-sm'
          : 'bg-transparent'
      )}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Logo */}
        <div className="flex items-center gap-3">
          {/* <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center shadow-lg shadow-indigo-500/30"> */}
          <div className="w-9 h-9  bg-none flex items-center justify-center ">
            {/* <Shield className="w-5 h-5 text-white" /> */}
            <img src="/logos/logobkkbn.png" alt=""  className="w-8" />
          </div>
          <div className="leading-tight">
            <div className="font-bold text-sm text-slate-900 dark:text-white font-display">WBS BKKBN</div>
            <div className="text-[10px] text-black-500 dark:text-slate-400 font-medium">Provinsi Sumatera Selatan</div>
          </div>
        </div>

        {/* Desktop nav */}
        <nav className="hidden md:flex items-center gap-3 ">
          {NAV_LINKS.map(({ label, href }) => (
            <button
              key={href}
              onClick={() => scrollTo(href)}
              className={cn(
                'px-3.5 py-2 rounded-lg text-sm font-medium transition-all duration-200',
                active === href
                  ? 'bg-indigo-50 dark:bg-indigo-900/50 text-indigo-700 dark:text-indigo-300'
                  : 'text-black-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800'
              )}
            >
              {label}
            </button>
          ))}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-2">
          <button
            onClick={onToggle}
            className="w-9 h-9 rounded-lg flex items-center justify-center text-black-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            {isDark ? <Sun className="w-4.5 h-4.5" /> : <Moon className="w-4.5 h-4.5" />}
          </button>
          <a
            href="/login"
            className="hidden sm:flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-indigo-300 dark:hover:border-indigo-600 transition-all"
          >
            Masuk
          </a>
          <a
            href="/pengaduan"
            className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold text-white bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 transition-all shadow-md shadow-indigo-500/25 hover:shadow-lg hover:shadow-indigo-500/30 hover:-translate-y-px active:translate-y-0"
          >
            Buat Laporan
          </a>
          <button
            className="md:hidden w-9 h-9 rounded-lg flex items-center justify-center text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
            onClick={() => setMobileOpen(v => !v)}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden border-t border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-3"
          >
            {NAV_LINKS.map(({ label, href }) => (
              <button
                key={href}
                onClick={() => scrollTo(href)}
                className="w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                {label}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  )
}

// ─── HERO SECTION ────────────────────────────────────────────────────────────

function HeroSection() {
  const [current, setCurrent] = useState(0)
  const [paused, setPaused] = useState(false)

  useEffect(() => {
    if (paused) return
    const t = setInterval(() => setCurrent(c => (c + 1) % HERO_SLIDES.length), 5000)
    return () => clearInterval(t)
  }, [paused])

  const slide = HERO_SLIDES[current]

  return (
    <section id="hero" className="relative min-h-screen flex items-center overflow-hidden pt-16">
      {/* BG image layer */}
      <AnimatePresence mode="sync">
        <motion.div
          key={current + '-bg'}
          initial={{ opacity: 0, scale: 1.05 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.9, ease: 'easeInOut' }}
          className="absolute inset-0 z-0"
        >
          <img
            src={slide.img}
            alt=""
            className="w-full h-full object-cover"
          />
          <div className={cn('absolute inset-0 bg-gradient-to-r opacity-90', slide.gradient)} />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent" />
        </motion.div>
      </AnimatePresence>

      {/* Grid pattern overlay */}
      <div className="absolute inset-0 z-10 opacity-10"
        style={{ backgroundImage: 'radial-gradient(circle, rgba(255,255,255,0.3) 1px, transparent 1px)', backgroundSize: '40px 40px' }}
      />

      {/* Content */}
      <div className="relative z-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 w-full">
        <div className="max-w-3xl">
          <AnimatePresence mode="wait">
            <motion.div
              key={current}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.5 }}
            >
              {/* Tag */}
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/15 backdrop-blur-sm border border-white/20 text-white text-xs font-semibold mb-6">
                <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                {slide.tag}
              </div>

              {/* Title */}
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold font-display text-white leading-tight mb-3">
                {slide.title}
              </h1>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold font-display leading-tight mb-6"
                style={{ color: slide.accent }}>
                {slide.highlight}
              </h1>

              {/* Sub */}
              <p className="text-lg text-white/80 max-w-xl mb-8 leading-relaxed">
                {slide.sub}
              </p>

              {/* CTA */}
              <div className="flex flex-wrap gap-3">
                <a
                  href="/pengaduan"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white text-indigo-700 font-semibold text-sm hover:bg-indigo-50 transition-all shadow-xl hover:shadow-2xl hover:-translate-y-0.5 active:translate-y-0"
                >
                  Buat Laporan Sekarang
                  <ArrowRight className="w-4 h-4" />
                </a>
                <button
                  onClick={() => document.querySelector('#tentang')?.scrollIntoView({ behavior: 'smooth' })}
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white/15 backdrop-blur-sm text-white font-semibold text-sm border border-white/25 hover:bg-white/25 transition-all"
                >
                  Pelajari Lebih Lanjut
                  <ChevronDown className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Slide indicators */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex items-center gap-3">
          {HERO_SLIDES.map((_, i) => (
            <button
              key={i}
              onClick={() => { setCurrent(i); setPaused(true); setTimeout(() => setPaused(false), 8000) }}
              className={cn(
                'transition-all duration-300 rounded-full',
                i === current ? 'w-8 h-2 bg-white' : 'w-2 h-2 bg-white/40 hover:bg-white/70'
              )}
            />
          ))}
        </div>

        {/* Scroll hint */}
        <motion.div
          animate={{ y: [0, 8, 0] }}
          transition={{ repeat: Infinity, duration: 2, ease: 'easeInOut' }}
          className="absolute bottom-8 right-8 text-white/50 hidden lg:flex flex-col items-center gap-1"
        >
          <ChevronDown className="w-5 h-5" />
        </motion.div>
      </div>
    </section>
  )
}

// ─── STATS BAR ───────────────────────────────────────────────────────────────

function StatsBar() {
  return (
    <section className="bg-white dark:bg-slate-900 border-y border-slate-200 dark:border-slate-800 py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          {STATS.map(({ icon: Icon, value, label, suffix, color }, i) => (
            <motion.div
              key={label}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="flex flex-col items-center text-center gap-2"
            >
              <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center bg-slate-50 dark:bg-slate-800', color)}>
                <Icon className="w-5 h-5" />
              </div>
              <div className="text-3xl font-bold font-display text-slate-900 dark:text-white">
                <AnimatedCounter value={value} suffix={suffix} />
              </div>
              <div className="text-sm text-slate-500 dark:text-slate-400">{label}</div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}

// ─── TENTANG SECTION ─────────────────────────────────────────────────────────

function TentangSection() {
  return (
    <section id="tentang" className="py-24 bg-slate-50 dark:bg-slate-950">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          {/* Left - text */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <SectionBadge>Tentang WBS</SectionBadge>
            <h2 className="text-3xl sm:text-4xl font-bold font-display text-slate-900 dark:text-white mb-6 leading-tight">
              Platform Pengaduan Resmi{' '}
              <span className="text-indigo-600 dark:text-indigo-400">BKKBN Sumsel</span>
            </h2>
            <p className="text-slate-600 dark:text-slate-400 text-base leading-relaxed mb-8">
              Sistem Informasi Pengaduan dan Layanan <strong className="text-slate-800 dark:text-slate-200">Whistle Blowing System (WBS)</strong> adalah platform terintegrasi yang memfasilitasi pelaporan dugaan pelanggaran secara aman dan terstruktur. Sistem ini mendukung proses pengelolaan melalui tahapan verifikasi, pemeriksaan, dan tindak lanjut oleh pihak berwenang — dengan pengaturan akses berbasis peran yang ketat untuk menjaga akuntabilitas di setiap tahapan.
            </p>

            {/* Kategori chips */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {KATEGORI.map(({ icon: Icon, label, desc, color }) => (
                <motion.div
                  key={label}
                  whileHover={{ y: -3, scale: 1.02 }}
                  transition={{ type: 'spring', stiffness: 300 }}
                  className={cn('flex flex-col gap-1 p-3 rounded-xl cursor-default', color)}
                >
                  <Icon className="w-4 h-4 mb-0.5" />
                  <div className="text-xs font-semibold">{label}</div>
                  <div className="text-[10px] opacity-75 leading-snug">{desc}</div>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* Right - feature cards */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="grid grid-cols-1 sm:grid-cols-2 gap-4"
          >
            {FITUR.map(({ icon: Icon, title, desc }, i) => (
              <motion.div
                key={title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
                whileHover={{ y: -4 }}
                className="group p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-indigo-300 dark:hover:border-indigo-700 hover:shadow-lg hover:shadow-indigo-500/10 transition-all duration-300"
              >
                <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-900/50 flex items-center justify-center mb-3 group-hover:bg-indigo-100 dark:group-hover:bg-indigo-900 transition-colors">
                  <Icon className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                </div>
                <div className="font-semibold text-sm text-slate-800 dark:text-slate-200 mb-1">{title}</div>
                <div className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">{desc}</div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  )
}

// ─── ALUR SECTION ────────────────────────────────────────────────────────────

function AlurSection() {
  const [activeStep, setActiveStep] = useState(null)

  return (
    <section id="alur" className="py-24 bg-white dark:bg-slate-900 overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <SectionBadge>Alur Pengaduan</SectionBadge>
          <h2 className="text-3xl sm:text-4xl font-bold font-display text-slate-900 dark:text-white mb-4">
            6 Langkah Mudah Melapor
          </h2>
          <p className="text-slate-500 dark:text-slate-400 max-w-xl mx-auto text-sm">
            Proses pengaduan yang transparan dan terstruktur dari penerimaan hingga penyelesaian.
          </p>
        </motion.div>

        {/* Timeline layout */}
        <div className="relative">
          {/* Connector line desktop */}
          <div className="hidden lg:block absolute top-16 left-0 right-0 h-0.5 bg-gradient-to-r from-indigo-200 via-purple-200 to-emerald-200 dark:from-indigo-900 dark:via-purple-900 dark:to-emerald-900 z-0" style={{ top: '4rem' }} />

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 relative z-10">
            {ALUR_STEPS.map(({ icon: Icon, step, title, desc, color, bg, iconColor }, i) => (
              <motion.div
                key={step}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1, duration: 0.5 }}
                className="flex flex-col items-center text-center group cursor-pointer"
                onMouseEnter={() => setActiveStep(i)}
                onMouseLeave={() => setActiveStep(null)}
              >
                {/* Icon circle */}
                <motion.div
                  animate={activeStep === i ? { scale: 1.15, y: -4 } : { scale: 1, y: 0 }}
                  transition={{ type: 'spring', stiffness: 300 }}
                  className={cn(
                    'w-14 h-14 rounded-2xl flex items-center justify-center mb-3 relative shadow-sm transition-shadow duration-300',
                    bg,
                    activeStep === i ? 'shadow-lg' : ''
                  )}
                >
                  <Icon className={cn('w-6 h-6', iconColor)} />
                  {/* Animated ring on hover */}
                  <motion.div
                    animate={activeStep === i ? { scale: [1, 1.4, 1.4], opacity: [0.5, 0, 0] } : { scale: 1, opacity: 0 }}
                    transition={{ duration: 0.8, repeat: Infinity }}
                    className={cn('absolute inset-0 rounded-2xl', bg)}
                  />
                </motion.div>

                {/* Step number */}
                <div className="text-[10px] font-mono font-bold text-slate-400 dark:text-slate-600 mb-1">{step}</div>

                {/* Title */}
                <div className={cn('font-semibold text-sm mb-1.5 transition-colors', activeStep === i ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-800 dark:text-slate-200')}>
                  {title}
                </div>

                {/* Desc */}
                <motion.div
                  animate={{ height: activeStep === i ? 'auto' : 0, opacity: activeStep === i ? 1 : 0 }}
                  transition={{ duration: 0.25 }}
                  className="overflow-hidden"
                >
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                    {desc}
                  </div>
                </motion.div>

                {/* Arrow between steps */}
                {i < ALUR_STEPS.length - 1 && (
                  <div className="hidden lg:block absolute" style={{ right: '-10px', top: '1.75rem' }}>
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        </div>

        {/* CTA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mt-16 text-center"
        >
          <a
            href="/pengaduan"
            className="inline-flex items-center gap-2 px-8 py-4 rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white font-semibold hover:from-indigo-700 hover:to-violet-700 transition-all shadow-xl shadow-indigo-500/25 hover:shadow-2xl hover:shadow-indigo-500/30 hover:-translate-y-0.5 text-sm"
          >
            Mulai Buat Laporan
            <ArrowRight className="w-4 h-4" />
          </a>
        </motion.div>
      </div>
    </section>
  )
}

// ─── INFORMASI WBS SECTION ───────────────────────────────────────────────────

function InformasiSection() {
  const [openIdx, setOpenIdx] = useState(null)

  return (
    <section id="informasi" className="py-24 bg-slate-50 dark:bg-slate-950">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-16 items-start">
          {/* Left - Info cards */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
          >
            <SectionBadge>Informasi WBS</SectionBadge>
            <h2 className="text-3xl sm:text-4xl font-bold font-display text-slate-900 dark:text-white mb-8 leading-tight">
              Semua yang Perlu Anda Ketahui
            </h2>

            {/* Info highlight boxes */}
            <div className="space-y-4">
              {[
                { icon: Lock, title: 'Perlindungan Pelapor', val: 'Identitas dijamin anonim oleh sistem', color: 'text-indigo-600 dark:text-indigo-400', bg: 'bg-indigo-50 dark:bg-indigo-900/30' },
                { icon: Activity, title: 'Status Real-time', val: 'Pantau perkembangan laporan kapan saja', color: 'text-emerald-600 dark:text-emerald-400', bg: 'bg-emerald-50 dark:bg-emerald-900/30' },
                { icon: PhoneCall, title: 'Dukungan Teknis', val: 'Tim siap membantu jika ada kendala', color: 'text-amber-600 dark:text-amber-400', bg: 'bg-amber-50 dark:bg-amber-900/30' },
                { icon: BookOpen, title: 'Dasar Hukum', val: 'UU No. 31/2014 Perlindungan Saksi & Korban', color: 'text-violet-600 dark:text-violet-400', bg: 'bg-violet-50 dark:bg-violet-900/30' },
              ].map(({ icon: Icon, title, val, color, bg }, i) => (
                <motion.div
                  key={title}
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                  whileHover={{ x: 4 }}
                  className="flex items-start gap-4 p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-indigo-200 dark:hover:border-indigo-800 transition-all"
                >
                  <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0', bg, color)}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="font-semibold text-sm text-slate-800 dark:text-slate-200">{title}</div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{val}</div>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* Right - FAQ accordion */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
          >
            <h3 className="text-xl font-bold font-display text-slate-900 dark:text-white mb-6 flex items-center gap-2">
              <HelpCircle className="w-5 h-5 text-indigo-500" />
              Pertanyaan Umum (FAQ)
            </h3>
            <div className="space-y-3">
              {INFO_WBS.map(({ q, a }, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 10 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.08 }}
                  className={cn(
                    'rounded-xl border transition-all duration-300 overflow-hidden',
                    openIdx === i
                      ? 'border-indigo-300 dark:border-indigo-700 bg-indigo-50/50 dark:bg-indigo-950/50'
                      : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-indigo-200 dark:hover:border-indigo-900'
                  )}
                >
                  <button
                    className="w-full flex items-center justify-between gap-3 px-5 py-4 text-left"
                    onClick={() => setOpenIdx(openIdx === i ? null : i)}
                  >
                    <span className="text-sm font-semibold text-slate-800 dark:text-slate-200">{q}</span>
                    <motion.div animate={{ rotate: openIdx === i ? 180 : 0 }} transition={{ duration: 0.2 }}>
                      <ChevronDown className="w-4 h-4 text-slate-400 flex-shrink-0" />
                    </motion.div>
                  </button>
                  <AnimatePresence>
                    {openIdx === i && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.25 }}
                      >
                        <div className="px-5 pb-4 text-sm text-slate-600 dark:text-slate-400 leading-relaxed border-t border-indigo-200/50 dark:border-indigo-800/50 pt-3">
                          {a}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}

// ─── SURVEI KEPUASAN ─────────────────────────────────────────────────────────

const SENTIMEN = [
  { icon: Frown, label: 'Kurang Puas', color: 'text-rose-500', bg: 'bg-rose-50 dark:bg-rose-950 border-rose-200 dark:border-rose-800', value: 1 },
  { icon: Meh, label: 'Cukup', color: 'text-amber-500', bg: 'bg-amber-50 dark:bg-amber-950 border-amber-200 dark:border-amber-800', value: 2 },
  { icon: Smile, label: 'Puas', color: 'text-emerald-500', bg: 'bg-emerald-50 dark:bg-emerald-950 border-emerald-200 dark:border-emerald-800', value: 3 },
]

function SurveiSection() {
  const [selected, setSelected] = useState(null)
  const [submitted, setSubmitted] = useState(false)
  const [note, setNote] = useState('')

  const handleSubmit = () => {
    if (!selected) return
    setSubmitted(true)
  }

  return (
    <section className="py-20 bg-gradient-to-br from-indigo-600 to-violet-700 dark:from-indigo-900 dark:to-violet-900 relative overflow-hidden">
      {/* BG pattern */}
      <div className="absolute inset-0 opacity-10"
        style={{ backgroundImage: 'radial-gradient(circle, white 1px, transparent 1px)', backgroundSize: '30px 30px' }}
      />

      <div className="relative z-10 max-w-2xl mx-auto px-4 sm:px-6 text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          {!submitted ? (
            <>
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/15 backdrop-blur-sm border border-white/20 text-white text-xs font-semibold mb-6">
                <MessageSquare className="w-3.5 h-3.5" />
                Survei Kepuasan
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold font-display text-white mb-3">
                Bagaimana Penilaian Anda?
              </h2>
              <p className="text-white/70 text-sm mb-8">
                Bantu kami meningkatkan kualitas layanan WBS BKKBN Sumsel
              </p>

              {/* Sentiment buttons */}
              <div className="flex justify-center gap-4 mb-6">
                {SENTIMEN.map(({ icon: Icon, label, color, bg, value }) => (
                  <motion.button
                    key={value}
                    whileHover={{ y: -4, scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setSelected(value)}
                    className={cn(
                      'flex flex-col items-center gap-2 p-4 rounded-2xl border-2 transition-all duration-200 w-28',
                      selected === value
                        ? 'bg-white border-white shadow-xl scale-105'
                        : 'bg-white/10 border-white/20 hover:bg-white/20'
                    )}
                  >
                    <Icon className={cn('w-8 h-8', selected === value ? color : 'text-white')} />
                    <span className={cn('text-xs font-medium', selected === value ? 'text-slate-700' : 'text-white/80')}>
                      {label}
                    </span>
                  </motion.button>
                ))}
              </div>

              {/* Note textarea */}
              <AnimatePresence>
                {selected && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="mb-5"
                  >
                    <textarea
                      value={note}
                      onChange={e => setNote(e.target.value)}
                      placeholder="Saran atau masukan Anda (opsional)..."
                      rows={3}
                      className="w-full px-4 py-3 rounded-xl bg-white/15 border border-white/20 text-white placeholder:text-white/40 text-sm focus:outline-none focus:ring-2 focus:ring-white/50 resize-none backdrop-blur-sm"
                    />
                  </motion.div>
                )}
              </AnimatePresence>

              <button
                onClick={handleSubmit}
                disabled={!selected}
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl bg-white text-indigo-700 font-semibold text-sm hover:bg-indigo-50 transition-all shadow-lg disabled:opacity-40 disabled:cursor-not-allowed hover:-translate-y-0.5 active:translate-y-0"
              >
                Kirim Penilaian
                <Send className="w-4 h-4" />
              </button>
            </>
          ) : (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="py-10"
            >
              <motion.div
                animate={{ scale: [1, 1.1, 1] }}
                transition={{ duration: 0.5 }}
                className="w-20 h-20 rounded-full bg-white/20 flex items-center justify-center mx-auto mb-5"
              >
                <CheckCircle2 className="w-10 h-10 text-white" />
              </motion.div>
              <h3 className="text-2xl font-bold text-white font-display mb-2">Terima Kasih!</h3>
              <p className="text-white/70 text-sm">Penilaian Anda sangat berharga bagi pengembangan layanan kami.</p>
            </motion.div>
          )}
        </motion.div>
      </div>
    </section>
  )
}

// ─── CTA SECTION ─────────────────────────────────────────────────────────────

function CTASection() {
  return (
    <section className="py-24 bg-white dark:bg-slate-900">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-none mb-6 mx-auto">
          <img src="/logos/logobkkbn.png" alt=""  className="w-16" />
          </div>
          <h2 className="text-3xl sm:text-4xl font-bold font-display text-slate-900 dark:text-white mb-4 leading-tight">
            Berani Melapor, Bantu{' '}
            <span className="text-indigo-600 dark:text-indigo-400">Tegakkan Integritas</span>
          </h2>
          <p className="text-slate-500 dark:text-slate-400 text-base max-w-xl mx-auto mb-8 leading-relaxed">
            Setiap laporan adalah langkah nyata menuju birokrasi yang bersih dan pemerintahan yang transparan. Anda dilindungi.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <a
              href="/pengaduan"
              className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white font-semibold hover:from-indigo-700 hover:to-violet-700 transition-all shadow-xl shadow-indigo-500/25 hover:-translate-y-0.5 text-sm"
            >
              Buat Laporan Sekarang
              <ArrowRight className="w-4 h-4" />
            </a>
            <a
              href="/login"
              className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-semibold hover:bg-slate-50 dark:hover:bg-slate-800 transition-all text-sm"
            >
              Login untuk Admin
              <ChevronRight className="w-4 h-4" />
            </a>
          </div>
        </motion.div>
      </div>
    </section>
  )
}

// ─── FOOTER ──────────────────────────────────────────────────────────────────

function Footer() {
  return (
    <footer className="bg-slate-900 dark:bg-slate-950 text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Main footer */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 py-14 border-b border-slate-800">
          {/* Brand */}
          <div className="lg:col-span-2">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-none flex items-center justify-center">
              <img src="/logos/logobkkbn.png" alt=""  className="w-8" />
              </div>
              <div>
                <div className="font-bold text-white font-display">WBS BKKBN Sumsel</div>
                <div className="text-xs text-slate-400">Whistle Blowing System</div>
              </div>
            </div>
            <p className="text-slate-400 text-sm leading-relaxed max-w-xs mb-5">
              Platform pengaduan resmi untuk mendukung transparansi dan akuntabilitas di lingkungan BKKBN Provinsi Sumatera Selatan.
            </p>
            <div className="flex flex-col gap-2 text-sm text-slate-400">
              <div className="flex items-start gap-2">
                <MapPin className="w-4 h-4 flex-shrink-0 mt-0.5 text-indigo-400" />
                <span>Jl. Demang Lebar Daun No.2, Palembang, Sumatera Selatan</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 flex-shrink-0 text-indigo-400" />
                <span>wbs@bkkbn-sumsel.go.id</span>
              </div>
              <div className="flex items-center gap-2">
                <PhoneCall className="w-4 h-4 flex-shrink-0 text-indigo-400" />
                <span>(0711) 123-456</span>
              </div>
            </div>
          </div>

          {/* Links */}
          <div>
            <div className="font-semibold text-white mb-4 text-sm">Navigasi</div>
            <ul className="space-y-2.5">
              {[
                ['Beranda', '#hero'],
                ['Tentang WBS', '#tentang'],
                ['Alur Pengaduan', '#alur'],
                ['Informasi & FAQ', '#informasi'],
                ['Buat Laporan', '/pengaduan'],
                ['Login Admin', '/login'],
              ].map(([label, href]) => (
                <li key={label}>
                  <a href={href} className="text-sm text-slate-400 hover:text-white transition-colors flex items-center gap-1.5 group">
                    <ChevronRight className="w-3 h-3 opacity-0 group-hover:opacity-100 -translate-x-1 group-hover:translate-x-0 transition-all text-indigo-400" />
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Regulasi */}
          <div>
            <div className="font-semibold text-white mb-4 text-sm">Regulasi & Kebijakan</div>
            <ul className="space-y-2.5">
              {[
                'UU No. 31/2014 — Saksi & Korban',
                'PerKa BKKBN No. 11/2018',
                'Perpres No. 54/2018 — Stranas PK',
                'Kebijakan Privasi',
                'Syarat & Ketentuan',
              ].map(label => (
                <li key={label}>
                  <a href="#" className="text-sm text-slate-400 hover:text-white transition-colors leading-snug block">
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <div>© {new Date().getFullYear()} BKKBN Provinsi Sumatera Selatan. Hak cipta dilindungi.</div>
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              Sistem Online
            </span>
            <span>v1.0.0</span>
          </div>
        </div>
      </div>
    </footer>
  )
}

// ─── MAIN PAGE ────────────────────────────────────────────────────────────────

export default function LandingPage() {
  const { isDark, toggle } = useDarkMode()

  return (
    <div className="min-h-screen bg-white dark:bg-slate-900">
      <Navbar isDark={isDark} onToggle={toggle} />
      <HeroSection />
      <StatsBar />
      <TentangSection />
      <AlurSection />
      <InformasiSection />
      <SurveiSection />
      <CTASection />
      <Footer />
    </div>
  )
}
