import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Shield, X, ChevronRight, CheckCircle2, AlertTriangle,
  Lock, Eye, FileText, Scale, Users, Phone, ExternalLink
} from 'lucide-react'
import { cn } from '@/lib/utils'

const POINTS = [
  {
    icon: Shield,
    color: 'text-indigo-600 dark:text-indigo-400',
    bg: 'bg-indigo-50 dark:bg-indigo-950',
    title: 'Sistem Pengaduan Resmi',
    desc: 'WBS adalah kanal pengaduan resmi BKKBN Provinsi Sumatera Selatan untuk melaporkan dugaan pelanggaran di lingkungan instansi.',
  },
  {
    icon: Lock,
    color: 'text-emerald-600 dark:text-emerald-400',
    bg: 'bg-emerald-50 dark:bg-emerald-950',
    title: 'Kerahasiaan Identitas',
    desc: 'Identitas pelapor dijamin kerahasiaannya. Data pribadi Anda tidak akan diungkapkan kepada pihak mana pun, termasuk terlapor.',
  },
  {
    icon: Eye,
    color: 'text-violet-600 dark:text-violet-400',
    bg: 'bg-violet-50 dark:bg-violet-950',
    title: 'Laporan yang Valid',
    desc: 'Sampaikan informasi yang Anda ketahui secara jujur dan bertanggung jawab. Laporan palsu atau fitnah dapat dikenai sanksi hukum.',
  },
  {
    icon: FileText,
    color: 'text-amber-600 dark:text-amber-400',
    bg: 'bg-amber-50 dark:bg-amber-950',
    title: 'Proses Terstruktur',
    desc: 'Setiap laporan akan melalui tahap verifikasi, pemeriksaan, dan tindak lanjut oleh pihak berwenang sesuai prosedur yang berlaku.',
  },
  {
    icon: Scale,
    color: 'text-rose-600 dark:text-rose-400',
    bg: 'bg-rose-50 dark:bg-rose-950',
    title: 'Dasar Hukum',
    desc: 'Sistem ini mengacu pada UU No. 31 Tahun 2014 tentang Perlindungan Saksi dan Korban serta peraturan internal BKKBN.',
  },
  {
    icon: Users,
    color: 'text-cyan-600 dark:text-cyan-400',
    bg: 'bg-cyan-50 dark:bg-cyan-950',
    title: 'Perlindungan Pelapor',
    desc: 'Pelapor yang beritikad baik mendapatkan perlindungan dari ancaman, tekanan, atau tindakan balasan dari pihak terlapor.',
  },
]

export default function DisclaimerPopup({ onAccept, onDecline }) {
  const [checked, setChecked] = useState(false)
  const [visible, setVisible] = useState(false)

  // Delay mount for entrance animation
  useEffect(() => {
    const t = setTimeout(() => setVisible(true), 100)
    return () => clearTimeout(t)
  }, [])

  const handleAccept = () => {
    if (!checked) return
    setVisible(false)
    setTimeout(() => onAccept?.(), 300)
  }

  const handleDecline = () => {
    setVisible(false)
    setTimeout(() => onDecline?.(), 300)
  }

  return (
    <AnimatePresence>
      {visible && (
        <>
          {/* Backdrop */}
          <motion.div
            key="backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm"
            onClick={handleDecline}
          />

          {/* Modal */}
          <motion.div
            key="modal"
            initial={{ opacity: 0, scale: 0.94, y: 24 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 16 }}
            transition={{ type: 'spring', stiffness: 300, damping: 28 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none"
          >
            <div
              className="w-full max-w-2xl max-h-[90vh] flex flex-col rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-2xl overflow-hidden pointer-events-auto"
              onClick={e => e.stopPropagation()}
            >
              {/* ── Header ── */}
              <div className="flex-shrink-0 px-6 py-5 border-b border-slate-100 dark:border-slate-800 bg-gradient-to-r from-indigo-600 to-violet-700 relative overflow-hidden">
                {/* Pattern */}
                <div
                  className="absolute inset-0 opacity-10 pointer-events-none"
                  style={{ backgroundImage: 'radial-gradient(circle, rgba(255,255,255,0.6) 1px, transparent 1px)', backgroundSize: '24px 24px' }}
                />
                <div className="relative flex items-start justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-white/20 backdrop-blur flex items-center justify-center border border-white/20 flex-shrink-0">
                      <Shield className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <h2 className="text-base font-bold text-white font-display leading-tight">
                        Informasi & Disclaimer
                      </h2>
                      <p className="text-white/70 text-xs mt-0.5">
                        Baca dengan seksama sebelum melanjutkan pengaduan
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={handleDecline}
                    className="w-8 h-8 rounded-lg flex items-center justify-center bg-white/10 hover:bg-white/20 text-white/80 hover:text-white transition-colors flex-shrink-0"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* ── Scrollable content ── */}
              <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6 min-h-0">

                {/* Intro */}
                <div className="flex items-start gap-3 p-4 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                  <AlertTriangle className="w-5 h-5 text-amber-500 flex-shrink-0 mt-0.5" />
                  <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                    Sebelum menyampaikan pengaduan, harap membaca dan memahami ketentuan penggunaan
                    sistem <strong className="text-slate-800 dark:text-slate-200">Whistle Blowing System (WBS)</strong> BKKBN Provinsi Sumatera Selatan berikut ini.
                  </p>
                </div>

                {/* Points grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {POINTS.map(({ icon: Icon, color, bg, title, desc }, i) => (
                    <motion.div
                      key={title}
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.05 * i, duration: 0.3 }}
                      className="flex items-start gap-3 p-4 rounded-xl border border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-200 dark:hover:border-slate-700 transition-colors"
                    >
                      <div className={cn('w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0', bg)}>
                        <Icon className={cn('w-4 h-4', color)} />
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-slate-800 dark:text-slate-200 mb-0.5">{title}</p>
                        <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">{desc}</p>
                      </div>
                    </motion.div>
                  ))}
                </div>

                {/* Contact info */}
                <div className="flex items-start gap-3 p-4 rounded-xl bg-indigo-50 dark:bg-indigo-950/50 border border-indigo-200 dark:border-indigo-800">
                  <Phone className="w-5 h-5 text-indigo-500 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-semibold text-indigo-800 dark:text-indigo-200 mb-1">
                      Butuh Bantuan?
                    </p>
                    <p className="text-xs text-indigo-600/80 dark:text-indigo-400/80 leading-relaxed">
                      Hubungi tim WBS BKKBN Sumsel melalui email{' '}
                      <a href="mailto:wbs@bkkbn-sumsel.go.id" className="underline underline-offset-2 font-medium">
                        wbs@bkkbn-sumsel.go.id
                      </a>{' '}
                      atau telepon <strong>(0711) 123-456</strong> pada hari kerja pukul 08.00–16.00 WIB.
                    </p>
                  </div>
                </div>
              </div>

              {/* ── Footer ── */}
              <div className="flex-shrink-0 px-6 py-5 border-t border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 space-y-4">

                {/* Checkbox agreement */}
                <label className="flex items-start gap-3 cursor-pointer group">
                  <div className="relative mt-0.5 flex-shrink-0">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={e => setChecked(e.target.checked)}
                      className="sr-only"
                    />
                    <motion.div
                      animate={{
                        backgroundColor: checked ? '#4f46e5' : 'transparent',
                        borderColor: checked ? '#4f46e5' : '#cbd5e1',
                        scale: checked ? [1, 1.15, 1] : 1,
                      }}
                      transition={{ duration: 0.2 }}
                      className="w-5 h-5 rounded-md border-2 flex items-center justify-center"
                    >
                      <AnimatePresence>
                        {checked && (
                          <motion.div
                            initial={{ scale: 0, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0, opacity: 0 }}
                            transition={{ duration: 0.15 }}
                          >
                            <CheckCircle2 className="w-3.5 h-3.5 text-white" strokeWidth={2.5} />
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </motion.div>
                  </div>
                  <span className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed group-hover:text-slate-800 dark:group-hover:text-slate-200 transition-colors">
                    Saya telah membaca, memahami, dan <strong className="text-slate-800 dark:text-slate-200">menyetujui</strong> seluruh ketentuan di atas, serta bersedia memberikan informasi yang benar dan dapat dipertanggung jawabkan.
                  </span>
                </label>

                {/* Action buttons */}
                <div className="flex items-center gap-3">
                  <button
                    onClick={handleDecline}
                    className="flex-1 py-2.5 px-4 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-600 dark:text-slate-400 hover:bg-white dark:hover:bg-slate-900 hover:border-slate-300 dark:hover:border-slate-600 transition-all"
                  >
                    Batalkan
                  </button>

                  <motion.button
                    onClick={handleAccept}
                    disabled={!checked}
                    whileHover={checked ? { y: -1 } : {}}
                    whileTap={checked ? { scale: 0.98 } : {}}
                    className={cn(
                      'flex-[2] flex items-center justify-center gap-2 py-2.5 px-6 rounded-xl text-sm font-semibold transition-all duration-200',
                      checked
                        ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-lg shadow-indigo-500/25 hover:from-indigo-700 hover:to-violet-700'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-400 cursor-not-allowed'
                    )}
                  >
                    Lanjutkan ke Formulir
                    <ChevronRight className="w-4 h-4" />
                  </motion.button>
                </div>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}