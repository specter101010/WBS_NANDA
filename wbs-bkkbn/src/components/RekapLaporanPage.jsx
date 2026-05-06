import { useState, useEffect, useCallback, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  BarChart2, Download, Calendar, ChevronDown,
  TrendingUp, TrendingDown, FileText, CheckCircle2,
  XCircle, Clock, Activity, RefreshCw, Printer,
  MapPin, Tag, PieChart as PieIcon,
  Table, BarChart, Minus, Info,
  SlidersHorizontal, Loader2,
} from 'lucide-react'
import {
  AreaChart, Area, BarChart as ReBarChart, Bar, PieChart, Pie,
  Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  Legend, RadarChart, Radar, PolarGrid, PolarAngleAxis,
} from 'recharts'
import { cn } from '@/lib/utils'
import { dashboardService } from '@/services/dashboardService'
import { rekapService } from '@/services/index'

// ─── HELPERS ─────────────────────────────────────────────────────────────────

const STATUS_FILL = {
  'Baru': '#3b82f6', 'Diverifikasi': '#4f46e5',
  'Dalam Pemeriksaan': '#f59e0b', 'Selesai': '#22c55e', 'Ditolak': '#ef4444',
}

const WARNA_FALLBACK = ['#4f46e5','#f59e0b','#7c3aed','#e11d48','#ea580c','#64748b','#06b6d4','#22c55e']

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl p-3 shadow-xl text-xs">
      <p className="font-semibold text-slate-700 dark:text-slate-300 mb-2">{label}</p>
      {payload.map((p, i) => (
        <div key={i} className="flex items-center gap-2 mb-1 last:mb-0">
          <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: p.color || p.fill }} />
          <span className="text-slate-500">{p.name}:</span>
          <span className="font-bold text-slate-800 dark:text-slate-200">{p.value}</span>
        </div>
      ))}
    </div>
  )
}

function SectionTitle({ icon: Icon, title, subtitle }) {
  return (
    <div className="flex items-center gap-2 mb-5">
      <div className="w-8 h-8 rounded-xl bg-indigo-50 dark:bg-indigo-950 flex items-center justify-center">
        <Icon className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
      </div>
      <div>
        <h3 className="font-bold text-sm text-slate-900 dark:text-white font-display">{title}</h3>
        {subtitle && <p className="text-xs text-slate-400 mt-0.5">{subtitle}</p>}
      </div>
    </div>
  )
}

function DeltaBadge({ delta }) {
  if (delta === undefined || delta === null) return null
  if (delta === 0) return <span className="text-xs text-slate-400 flex items-center gap-0.5"><Minus className="w-3 h-3" />0%</span>
  const up = delta > 0
  return (
    <span className={cn('text-xs font-semibold flex items-center gap-0.5', up ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-500')}>
      {up ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}{Math.abs(delta)}%
    </span>
  )
}

function StatCard({ icon: Icon, label, value, sub, color, bg, delta, loading }) {
  return (
    <motion.div whileHover={{ y: -3 }}
      className="relative p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 overflow-hidden group hover:shadow-lg transition-all duration-300">
      <div className={cn('absolute -right-4 -top-4 w-20 h-20 rounded-full opacity-10 group-hover:opacity-20 transition-opacity', bg)} />
      <div className="flex items-start justify-between mb-3">
        <div className={cn('w-9 h-9 rounded-xl flex items-center justify-center', bg)}>
          <Icon className={cn('w-4 h-4', color)} />
        </div>
        {delta !== undefined && <DeltaBadge delta={delta} />}
      </div>
      <div className={cn('text-2xl font-bold font-display', color || 'text-slate-900 dark:text-white')}>
        {loading
          ? <div className="w-12 h-7 bg-slate-200 dark:bg-slate-700 rounded animate-pulse" />
          : value}
      </div>
      <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{label}</div>
      {sub && <div className="text-[10px] text-slate-400 mt-1">{sub}</div>}
    </motion.div>
  )
}

// ─── FILTER BAR ──────────────────────────────────────────────────────────────

function FilterBar({ tahun, setTahun, periode, setPeriode }) {
  const tahunOpts = []
  const currentYear = new Date().getFullYear()
  for (let y = currentYear; y >= currentYear - 4; y--) tahunOpts.push(y.toString())

  return (
    <div className="flex items-center gap-2 flex-wrap p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
      <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400 mr-1">
        <SlidersHorizontal className="w-3.5 h-3.5" /> Filter:
      </div>
      {[
        { val: tahun, set: setTahun, opts: tahunOpts, icon: Calendar },
        { val: periode, set: setPeriode, opts: ['Bulanan', 'Per Kuartal'], icon: BarChart },
      ].map(({ val, set, opts, icon: Ic }, i) => (
        <div key={i} className="relative flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:border-indigo-300 transition-colors">
          <Ic className="w-3.5 h-3.5 text-slate-400" />
          <select value={val} onChange={e => set(e.target.value)}
            className="bg-transparent text-xs font-medium text-slate-700 dark:text-slate-300 outline-none cursor-pointer pr-4 appearance-none">
            {opts.map(o => <option key={o}>{o}</option>)}
          </select>
          <ChevronDown className="w-3 h-3 text-slate-400 pointer-events-none absolute right-2" />
        </div>
      ))}
      <div className="ml-auto flex items-center gap-1 px-2 py-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-950 border border-emerald-200 dark:border-emerald-800">
        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
        <span className="text-[10px] font-semibold text-emerald-700 dark:text-emerald-300">Data Live</span>
      </div>
    </div>
  )
}

// ─── TABLE: REKAP PER KATEGORI ───────────────────────────────────────────────

function TabelKategori({ data, stats }) {
  const totalAll    = stats?.total    || data.reduce((a, b) => a + b.total, 0)
  const totalSelesai = data.reduce((a, b) => a + b.selesai, 0)
  const totalProses  = data.reduce((a, b) => a + b.dalam_proses, 0)
  const totalBaru    = data.reduce((a, b) => a + b.baru, 0)
  const totalDitolak = data.reduce((a, b) => a + b.ditolak, 0)
  const avgHari      = data.length > 0 ? Math.round(data.reduce((a, b) => a + (b.avg_hari || 0), 0) / data.length) : 0
  const rateAll      = totalAll > 0 ? Math.round((totalSelesai / totalAll) * 100) : 0

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 overflow-hidden">
      <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800">
        <SectionTitle icon={Tag} title="Rekap per Kategori" subtitle="Breakdown lengkap setiap jenis pelanggaran" />
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-slate-50/70 dark:bg-slate-800/40 border-b border-slate-100 dark:border-slate-800">
              {['Kategori','Total','Selesai','Dalam Proses','Baru','Ditolak','Rata-rata Selesai','Tingkat Selesai'].map(h => (
                <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-slate-500 whitespace-nowrap">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.map((row, i) => {
              const rate = row.total > 0 ? Math.round((row.selesai / row.total) * 100) : 0
              return (
                <motion.tr key={row.kategori} initial={{ opacity:0, y:6 }} animate={{ opacity:1, y:0 }} transition={{ delay: i * 0.05 }}
                  className="border-b border-slate-50 dark:border-slate-800/50 last:border-0 hover:bg-slate-50/60 dark:hover:bg-slate-800/30">
                  <td className="px-4 py-3.5">
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ background: row.warna || WARNA_FALLBACK[i % WARNA_FALLBACK.length] }} />
                      <span className="text-xs font-semibold text-slate-800 dark:text-slate-200 whitespace-nowrap">{row.kategori}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3.5"><span className="text-sm font-bold text-slate-900 dark:text-white">{row.total}</span></td>
                  <td className="px-4 py-3.5"><span className="text-xs font-semibold text-emerald-600">{row.selesai}</span></td>
                  <td className="px-4 py-3.5"><span className="text-xs font-semibold text-amber-600">{row.dalam_proses}</span></td>
                  <td className="px-4 py-3.5"><span className="text-xs font-semibold text-blue-600">{row.baru}</span></td>
                  <td className="px-4 py-3.5"><span className="text-xs font-semibold text-rose-600">{row.ditolak}</span></td>
                  <td className="px-4 py-3.5"><span className="text-xs text-slate-600 font-medium">{row.avg_hari} hari</span></td>
                  <td className="px-4 py-3.5">
                    <div className="flex items-center gap-2">
                      <div className="flex-1 h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden min-w-[60px]">
                        <motion.div initial={{ width:0 }} animate={{ width:`${rate}%` }} transition={{ duration:0.8, delay: i * 0.05 }}
                          className="h-full rounded-full" style={{ background: rate >= 75 ? '#22c55e' : rate >= 50 ? '#f59e0b' : '#ef4444' }} />
                      </div>
                      <span className="text-xs font-bold text-slate-700 dark:text-slate-300 w-8 text-right">{rate}%</span>
                    </div>
                  </td>
                </motion.tr>
              )
            })}
          </tbody>
          <tfoot>
            <tr className="bg-indigo-50/50 dark:bg-indigo-950/30 border-t-2 border-indigo-200 dark:border-indigo-800">
              <td className="px-4 py-3 text-xs font-bold text-indigo-700 dark:text-indigo-300">TOTAL</td>
              {[totalAll, totalSelesai, totalProses, totalBaru, totalDitolak].map((v, i) => (
                <td key={i} className="px-4 py-3 text-sm font-bold text-indigo-700 dark:text-indigo-300">{v}</td>
              ))}
              <td className="px-4 py-3 text-xs font-bold text-indigo-700 dark:text-indigo-300">{avgHari} hari</td>
              <td className="px-4 py-3 text-sm font-bold text-indigo-700 dark:text-indigo-300">{rateAll}%</td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  )
}

// ─── TABLE: REKAP PER KOTA ───────────────────────────────────────────────────

function TabelKota({ data, totalAll }) {
  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 overflow-hidden">
      <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800">
        <SectionTitle icon={MapPin} title="Rekap per Wilayah" subtitle="Distribusi pengaduan berdasarkan kota/kabupaten" />
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-slate-50/70 dark:bg-slate-800/40 border-b border-slate-100 dark:border-slate-800">
              {['#','Kota / Kabupaten','Total','Selesai','Belum Selesai','Tingkat Selesai','Porsi'].map(h => (
                <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-slate-500">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.map((row, i) => {
              const rate  = row.total > 0 ? Math.round((row.selesai / row.total) * 100) : 0
              const belum = row.total - row.selesai
              const porsi = totalAll > 0 ? Math.round((row.total / totalAll) * 100) : 0
              return (
                <motion.tr key={row.kota} initial={{ opacity:0, y:6 }} animate={{ opacity:1, y:0 }} transition={{ delay: i * 0.05 }}
                  className="border-b border-slate-50 dark:border-slate-800/50 last:border-0 hover:bg-slate-50/60 dark:hover:bg-slate-800/30">
                  <td className="px-4 py-3.5">
                    <div className={cn('w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold',
                      i === 0 ? 'bg-amber-100 text-amber-700' : 'bg-slate-100 text-slate-500')}>{i + 1}</div>
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ background: WARNA_FALLBACK[i % WARNA_FALLBACK.length] }} />
                      <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">{row.kota}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3.5"><span className="text-sm font-bold text-slate-900 dark:text-white">{row.total}</span></td>
                  <td className="px-4 py-3.5"><span className="text-xs font-semibold text-emerald-600">{row.selesai}</span></td>
                  <td className="px-4 py-3.5"><span className="text-xs font-semibold text-amber-600">{belum}</span></td>
                  <td className="px-4 py-3.5">
                    <div className="flex items-center gap-2">
                      <div className="flex-1 h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden min-w-[50px]">
                        <motion.div initial={{ width:0 }} animate={{ width:`${rate}%` }} transition={{ duration:0.8 }}
                          className="h-full rounded-full" style={{ background: WARNA_FALLBACK[i % WARNA_FALLBACK.length] }} />
                      </div>
                      <span className="text-xs font-bold text-slate-700 w-8 text-right">{rate}%</span>
                    </div>
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="flex items-center gap-2">
                      <div className="w-16 h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                        <motion.div initial={{ width:0 }} animate={{ width:`${porsi}%` }} className="h-full bg-indigo-400 rounded-full" />
                      </div>
                      <span className="text-xs text-slate-500">{porsi}%</span>
                    </div>
                  </td>
                </motion.tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}

// ─── TABLE: REKAP BULANAN ────────────────────────────────────────────────────

function TabelBulanan({ data, tahun, stats }) {
  const totalMasuk   = data.reduce((a, b) => a + b.masuk, 0)
  const totalSelesai = data.reduce((a, b) => a + b.selesai, 0)
  const totalProses  = data.reduce((a, b) => a + b.dalam_proses, 0)
  const totalDitolak = data.reduce((a, b) => a + b.ditolak, 0)
  const rateAll      = totalMasuk > 0 ? Math.round((totalSelesai / totalMasuk) * 100) : 0

  // Format label bulan: "2026-03" → "Mar 2026"
  const formatBulan = (str) => {
    if (!str) return ''
    try {
      return new Date(str + '-01').toLocaleDateString('id-ID', { month: 'short', year: 'numeric' })
    } catch { return str }
  }

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 overflow-hidden">
      <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800">
        <SectionTitle icon={Calendar} title="Rekap Bulanan" subtitle={`Data pengaduan per bulan — ${tahun}`} />
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-slate-50/70 dark:bg-slate-800/40 border-b border-slate-100 dark:border-slate-800">
              {['Bulan','Masuk','Selesai','Dalam Proses','Ditolak','Akum. Masuk','Akum. Selesai','Rate'].map(h => (
                <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-slate-500 whitespace-nowrap">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {(() => {
              let cumMasuk = 0, cumSelesai = 0
              return data.map((row, i) => {
                cumMasuk  += row.masuk
                cumSelesai += row.selesai
                const rate = row.masuk > 0 ? Math.round((row.selesai / row.masuk) * 100) : 0
                return (
                  <motion.tr key={row.bulan || i} initial={{ opacity:0, y:4 }} animate={{ opacity:1, y:0 }} transition={{ delay: i * 0.03 }}
                    className="border-b border-slate-50 dark:border-slate-800/50 last:border-0 hover:bg-slate-50/60 dark:hover:bg-slate-800/30">
                    <td className="px-4 py-3 text-xs font-semibold text-slate-700 dark:text-slate-300">{formatBulan(row.bulan)}</td>
                    <td className="px-4 py-3 text-sm font-bold text-indigo-600">{row.masuk}</td>
                    <td className="px-4 py-3 text-xs font-semibold text-emerald-600">{row.selesai}</td>
                    <td className="px-4 py-3 text-xs font-semibold text-amber-600">{row.dalam_proses}</td>
                    <td className="px-4 py-3 text-xs font-semibold text-rose-600">{row.ditolak}</td>
                    <td className="px-4 py-3 text-xs text-slate-600 font-medium">{cumMasuk}</td>
                    <td className="px-4 py-3 text-xs text-slate-600 font-medium">{cumSelesai}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="w-12 h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                          <div className="h-full rounded-full" style={{ width:`${rate}%`, background: rate >= 75 ? '#22c55e' : rate >= 50 ? '#f59e0b' : '#ef4444' }} />
                        </div>
                        <span className="text-xs font-bold text-slate-700">{rate}%</span>
                      </div>
                    </td>
                  </motion.tr>
                )
              })
            })()}
          </tbody>
          <tfoot>
            <tr className="bg-indigo-50/50 dark:bg-indigo-950/30 border-t-2 border-indigo-200 dark:border-indigo-800">
              <td className="px-4 py-3 text-xs font-bold text-indigo-700 dark:text-indigo-300">TOTAL {tahun}</td>
              {[totalMasuk, totalSelesai, totalProses, totalDitolak].map((v, i) => (
                <td key={i} className="px-4 py-3 text-sm font-bold text-indigo-700 dark:text-indigo-300">{v}</td>
              ))}
              <td colSpan={3} className="px-4 py-3 text-xs font-bold text-indigo-700 dark:text-indigo-300">Rate keseluruhan: {rateAll}%</td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  )
}

// ─── MAIN PAGE ────────────────────────────────────────────────────────────────

export default function RekapLaporanPage() {
  const [tahun,    setTahun]    = useState(new Date().getFullYear().toString())
  const [periode,  setPeriode]  = useState('Bulanan')
  const [viewMode, setViewMode] = useState('grafik')
  const [printing, setPrinting] = useState(false)
  const [loading,  setLoading]  = useState(true)

  const [stats,        setStats]        = useState(null)
  const [kategoriData, setKategoriData] = useState([])
  const [kotaData,     setKotaData]     = useState([])
  const [bulananData,  setBulananData]  = useState([])

  const fetchAll = useCallback(async () => {
    setLoading(true)
    try {
      // Semua dipanggil paralel — gagal salah satu tidak block yang lain
      const [statsRes, katRes, kotaRes, bulRes] = await Promise.allSettled([
        dashboardService.getStats(),
        rekapService.perKategori(tahun),
        rekapService.perKota(tahun),
        rekapService.perBulan(tahun),       // ← alias yang baru kita tambahkan
      ])
      if (statsRes.status === 'fulfilled') setStats(statsRes.value)
      if (katRes.status  === 'fulfilled') setKategoriData(katRes.value  || [])
      if (kotaRes.status === 'fulfilled') setKotaData(kotaRes.value     || [])
      if (bulRes.status  === 'fulfilled') setBulananData(bulRes.value   || [])
    } catch (e) { console.error('Rekap fetch error:', e) }
    finally { setLoading(false) }
  }, [tahun])

  useEffect(() => { fetchAll() }, [fetchAll])

  const handlePrint = () => {
    setPrinting(true)
    setTimeout(() => { window.print(); setPrinting(false) }, 300)
  }

  // ── Computed values ──
  const totalAll     = stats?.total             ?? 0
  const totalSelesai = stats?.selesai           ?? 0
  const totalProses  = (stats?.dalam_pemeriksaan ?? 0) + (stats?.diverifikasi ?? 0)
  const totalDitolak = stats?.ditolak           ?? 0
  const rateSelesai  = stats?.rate_selesai      ?? 0
  const avgHari      = kategoriData.length > 0
    ? Math.round(kategoriData.reduce((a, k) => a + (k.avg_hari || 0), 0) / kategoriData.length)
    : 0

  // Chart tren — support bulanan & per kuartal
  const trenData = useMemo(() => {
    if (periode === 'Per Kuartal' && bulananData.length > 0) {
      const quarters = [
        { label:`Q1 ${tahun}`, months:['01','02','03'] },
        { label:`Q2 ${tahun}`, months:['04','05','06'] },
        { label:`Q3 ${tahun}`, months:['07','08','09'] },
        { label:`Q4 ${tahun}`, months:['10','11','12'] },
      ]
      return quarters.map(q => {
        const qData = bulananData.filter(d => q.months.some(m => d.bulan?.endsWith(`-${m}`)))
        return {
          bulan:   q.label,
          masuk:   qData.reduce((a, b) => a + b.masuk,   0),
          selesai: qData.reduce((a, b) => a + b.selesai, 0),
        }
      })
    }
    // Bulanan: "2026-03" → label "03"
    return bulananData.map(d => ({
      bulan:   d.bulan?.slice(5) || '',
      masuk:   d.masuk,
      selesai: d.selesai,
    }))
  }, [bulananData, periode, tahun])

  // Pie status
  const statusPie = useMemo(() => {
    if (!stats) return []
    return [
      { name:'Baru',              value: stats.baru              ?? 0, fill: STATUS_FILL['Baru'] },
      { name:'Diverifikasi',      value: stats.diverifikasi      ?? 0, fill: STATUS_FILL['Diverifikasi'] },
      { name:'Dalam Pemeriksaan', value: stats.dalam_pemeriksaan ?? 0, fill: STATUS_FILL['Dalam Pemeriksaan'] },
      { name:'Selesai',           value: stats.selesai           ?? 0, fill: STATUS_FILL['Selesai'] },
      { name:'Ditolak',           value: stats.ditolak           ?? 0, fill: STATUS_FILL['Ditolak'] },
    ].filter(d => d.value > 0)
  }, [stats])

  // Radar data
  const radarData = useMemo(() => kategoriData.map(k => ({
    subject: k.kategori?.length > 12 ? k.kategori.slice(0, 12) + '…' : k.kategori,
    A: k.total,
  })), [kategoriData])

  // Quarter summary
  const quarterSummary = useMemo(() => {
    const quarters = [
      { label:`Q1 ${tahun}`, months:['01','02','03'] },
      { label:`Q2 ${tahun}`, months:['04','05','06'] },
      { label:`Q3 ${tahun}`, months:['07','08','09'] },
      { label:`Q4 ${tahun}`, months:['10','11','12'] },
    ]
    return quarters.map(q => {
      const qData = bulananData.filter(d => q.months.some(m => d.bulan?.endsWith(`-${m}`)))
      return {
        label:   q.label,
        masuk:   qData.reduce((a, b) => a + b.masuk,   0),
        selesai: qData.reduce((a, b) => a + b.selesai, 0),
      }
    })
  }, [bulananData, tahun])

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-24">
        <Loader2 className="w-8 h-8 animate-spin text-indigo-500 mb-4" />
        <p className="text-sm text-slate-500">Memuat data rekap...</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <div className="w-8 h-8 rounded-xl bg-indigo-100 dark:bg-indigo-950 flex items-center justify-center">
              <BarChart2 className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
            </div>
            <h2 className="text-xl font-bold font-display text-slate-900 dark:text-white">Rekap & Laporan</h2>
          </div>
          <p className="text-sm text-slate-500 dark:text-slate-400 ml-10">Rekapitulasi pengaduan WBS — Tahun {tahun}</p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <div className="flex items-center bg-slate-100 dark:bg-slate-800 rounded-xl p-1">
            {[{ id:'grafik', icon:BarChart, label:'Grafik' }, { id:'tabel', icon:Table, label:'Tabel' }].map(({ id, icon:Ic, label }) => (
              <button key={id} onClick={() => setViewMode(id)}
                className={cn('flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all',
                  viewMode === id ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm' : 'text-slate-500 hover:text-slate-700')}>
                <Ic className="w-3.5 h-3.5" /> {label}
              </button>
            ))}
          </div>
          <button onClick={handlePrint} disabled={printing}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-600 dark:text-slate-400 disabled:opacity-50">
            <Printer className="w-3.5 h-3.5" /> Cetak
          </button>
          <button onClick={fetchAll}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-600 dark:text-slate-400">
            <RefreshCw className="w-3.5 h-3.5" /> Refresh
          </button>
          <button className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-md shadow-indigo-500/20">
            <Download className="w-3.5 h-3.5" /> Export Excel
          </button>
        </div>
      </div>

      <FilterBar tahun={tahun} setTahun={setTahun} periode={periode} setPeriode={setPeriode} />

      {/* KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <StatCard icon={FileText}     label="Total Pengaduan"      value={totalAll}            color="text-indigo-600 dark:text-indigo-400" bg="bg-indigo-100 dark:bg-indigo-900" />
        <StatCard icon={CheckCircle2} label="Selesai"              value={totalSelesai}         color="text-emerald-600 dark:text-emerald-400" bg="bg-emerald-100 dark:bg-emerald-900" />
        <StatCard icon={Activity}     label="Dalam Proses"         value={totalProses}          color="text-amber-600 dark:text-amber-400" bg="bg-amber-100 dark:bg-amber-900" />
        <StatCard icon={XCircle}      label="Ditolak"              value={totalDitolak}         color="text-rose-600 dark:text-rose-400" bg="bg-rose-100 dark:bg-rose-900" />
        <StatCard icon={TrendingUp}   label="Tingkat Penyelesaian" value={`${rateSelesai}%`}
          sub={`${totalSelesai} dari ${totalAll} laporan`}
          color="text-violet-600 dark:text-violet-400" bg="bg-violet-100 dark:bg-violet-900" />
        <StatCard icon={Clock}        label="Rata-rata Selesai"    value={`${avgHari}hr`}
          sub="Rata-rata per kategori"
          color="text-cyan-600 dark:text-cyan-400" bg="bg-cyan-100 dark:bg-cyan-900" />
      </div>

      {/* Views */}
      <AnimatePresence mode="wait">
        {viewMode === 'grafik' && (
          <motion.div key="grafik" initial={{ opacity:0, y:12 }} animate={{ opacity:1, y:0 }} exit={{ opacity:0, y:-8 }} className="space-y-5">

            {/* Row 1: Tren + Pie */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
              <div className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 p-5">
                <SectionTitle icon={TrendingUp} title="Tren Pengaduan" subtitle={`${periode} — ${tahun}`} />
                {trenData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={220}>
                    <AreaChart data={trenData} margin={{ top:5, right:5, bottom:0, left:-20 }}>
                      <defs>
                        <linearGradient id="gM" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#4f46e5" stopOpacity={0.3} /><stop offset="100%" stopColor="#4f46e5" stopOpacity={0} /></linearGradient>
                        <linearGradient id="gS" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#22c55e" stopOpacity={0.25} /><stop offset="100%" stopColor="#22c55e" stopOpacity={0} /></linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" strokeOpacity={0.4} />
                      <XAxis dataKey="bulan" tick={{ fontSize:11, fill:'#94a3b8' }} axisLine={false} tickLine={false} />
                      <YAxis tick={{ fontSize:11, fill:'#94a3b8' }} axisLine={false} tickLine={false} allowDecimals={false} />
                      <Tooltip content={<CustomTooltip />} />
                      <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize:'11px', paddingTop:'12px' }} />
                      <Area type="monotone" dataKey="masuk"   name="Masuk"   stroke="#4f46e5" strokeWidth={2} fill="url(#gM)" dot={{ r:3, fill:'#4f46e5' }} />
                      <Area type="monotone" dataKey="selesai" name="Selesai" stroke="#22c55e" strokeWidth={2} fill="url(#gS)" dot={{ r:3, fill:'#22c55e' }} />
                    </AreaChart>
                  </ResponsiveContainer>
                ) : <div className="h-[220px] flex items-center justify-center text-sm text-slate-400">Belum ada data</div>}
              </div>

              <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 p-5">
                <SectionTitle icon={PieIcon} title="Distribusi Status" />
                {statusPie.length > 0 ? (
                  <>
                    <ResponsiveContainer width="100%" height={160}>
                      <PieChart>
                        <Pie data={statusPie} cx="50%" cy="50%" innerRadius={42} outerRadius={68} paddingAngle={3} dataKey="value">
                          {statusPie.map((d, i) => <Cell key={i} fill={d.fill} />)}
                        </Pie>
                        <Tooltip formatter={(v, n) => [v, n]} />
                      </PieChart>
                    </ResponsiveContainer>
                    <div className="space-y-2 mt-2">
                      {statusPie.map(d => {
                        const pct = totalAll > 0 ? Math.round((d.value / totalAll) * 100) : 0
                        return (
                          <div key={d.name} className="flex items-center gap-2">
                            <span className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ background: d.fill }} />
                            <span className="text-[11px] text-slate-500 flex-1 truncate">{d.name}</span>
                            <span className="text-[11px] font-bold text-slate-700">{d.value}</span>
                            <span className="text-[10px] text-slate-400 w-7 text-right">{pct}%</span>
                          </div>
                        )
                      })}
                    </div>
                  </>
                ) : <div className="h-[200px] flex items-center justify-center text-sm text-slate-400">Belum ada data</div>}
              </div>
            </div>

            {/* Row 2: Bar kategori + Radar */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
              <div className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 p-5">
                <SectionTitle icon={Tag} title="Volume per Kategori" />
                {kategoriData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={220}>
                    <ReBarChart data={kategoriData} barGap={3} margin={{ top:5, right:5, bottom:0, left:-20 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" strokeOpacity={0.4} vertical={false} />
                      <XAxis dataKey="kategori" tick={{ fontSize:9, fill:'#94a3b8' }} axisLine={false} tickLine={false}
                        tickFormatter={v => v.length > 10 ? v.slice(0, 10) + '…' : v} />
                      <YAxis tick={{ fontSize:11, fill:'#94a3b8' }} axisLine={false} tickLine={false} allowDecimals={false} />
                      <Tooltip content={<CustomTooltip />} cursor={{ fill:'rgba(99,102,241,0.06)' }} />
                      <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize:'11px', paddingTop:'12px' }} />
                      <Bar dataKey="total"       name="Total"       fill="#4f46e5" radius={[4,4,0,0]} />
                      <Bar dataKey="selesai"     name="Selesai"     fill="#22c55e" radius={[4,4,0,0]} />
                      <Bar dataKey="dalam_proses" name="Dalam Proses" fill="#f59e0b" radius={[4,4,0,0]} />
                    </ReBarChart>
                  </ResponsiveContainer>
                ) : <div className="h-[220px] flex items-center justify-center text-sm text-slate-400">Belum ada data</div>}
              </div>

              <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 p-5">
                <SectionTitle icon={Activity} title="Profil Kategori" />
                {radarData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={200}>
                    <RadarChart data={radarData}>
                      <PolarGrid stroke="#e2e8f0" />
                      <PolarAngleAxis dataKey="subject" tick={{ fontSize:9, fill:'#94a3b8' }} />
                      <Radar name="Jumlah" dataKey="A" stroke="#4f46e5" fill="#4f46e5" fillOpacity={0.2} strokeWidth={2} />
                      <Tooltip formatter={v => [v, 'Laporan']} />
                    </RadarChart>
                  </ResponsiveContainer>
                ) : <div className="h-[200px] flex items-center justify-center text-sm text-slate-400">Belum ada data</div>}
              </div>
            </div>

            {/* Row 3: Kota + Avg hari */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 p-5">
                <SectionTitle icon={MapPin} title="Volume per Wilayah" />
                <div className="space-y-3">
                  {kotaData.slice(0, 8).map((d, i) => {
                    const maxTotal = kotaData[0]?.total || 1
                    const pct = Math.round((d.total / maxTotal) * 100)
                    return (
                      <motion.div key={d.kota} initial={{ opacity:0, x:-12 }} animate={{ opacity:1, x:0 }} transition={{ delay: i * 0.06 }}
                        className="flex items-center gap-3">
                        <span className="text-[10px] font-bold text-slate-400 w-3 flex-shrink-0">{i + 1}</span>
                        <span className="text-xs text-slate-600 dark:text-slate-400 w-28 flex-shrink-0 truncate">{d.kota}</span>
                        <div className="flex-1 h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                          <motion.div initial={{ width:0 }} animate={{ width:`${pct}%` }} className="h-full rounded-full"
                            style={{ background: WARNA_FALLBACK[i % WARNA_FALLBACK.length] }} />
                        </div>
                        <span className="text-xs font-bold text-slate-700 w-6 text-right">{d.total}</span>
                      </motion.div>
                    )
                  })}
                  {kotaData.length === 0 && <p className="text-sm text-slate-400 text-center py-4">Belum ada data</p>}
                </div>
              </div>

              <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 p-5">
                <SectionTitle icon={Clock} title="Rata-rata Hari Penyelesaian" />
                {kategoriData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={200}>
                    <ReBarChart data={kategoriData} layout="vertical" margin={{ top:0, right:30, bottom:0, left:0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" strokeOpacity={0.4} horizontal={false} />
                      <XAxis type="number" tick={{ fontSize:11, fill:'#94a3b8' }} axisLine={false} tickLine={false} />
                      <YAxis type="category" dataKey="kategori" width={90} tick={{ fontSize:9, fill:'#94a3b8' }} axisLine={false} tickLine={false}
                        tickFormatter={v => v.length > 12 ? v.slice(0, 12) + '…' : v} />
                      <Tooltip formatter={v => [`${v} hari`, 'Rata-rata']} />
                      <Bar dataKey="avg_hari" name="Rata-rata hari" fill="#4f46e5" radius={[0,4,4,0]}>
                        {kategoriData.map((d, i) => <Cell key={i} fill={d.warna || WARNA_FALLBACK[i % WARNA_FALLBACK.length]} />)}
                      </Bar>
                    </ReBarChart>
                  </ResponsiveContainer>
                ) : <div className="h-[200px] flex items-center justify-center text-sm text-slate-400">Belum ada data</div>}
              </div>
            </div>

            {/* Quarter summary */}
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 p-5">
              <SectionTitle icon={Calendar} title="Ringkasan Per Kuartal" subtitle={`Masuk vs Selesai — ${tahun}`} />
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {quarterSummary.map((q, i) => {
                  const rate   = q.masuk > 0 ? Math.round((q.selesai / q.masuk) * 100) : 0
                  const isLast = i === quarterSummary.length - 1
                  return (
                    <motion.div key={q.label} initial={{ opacity:0, y:12 }} animate={{ opacity:1, y:0 }} transition={{ delay: i * 0.08 }}
                      className={cn('p-4 rounded-xl border',
                        isLast ? 'bg-indigo-50 dark:bg-indigo-950/50 border-indigo-200 dark:border-indigo-800' : 'bg-slate-50 dark:bg-slate-800 border-slate-100 dark:border-slate-700')}>
                      <div className="flex items-center justify-between mb-3">
                        <span className={cn('text-xs font-bold', isLast ? 'text-indigo-600' : 'text-slate-500')}>{q.label}</span>
                        <span className={cn('text-[10px] font-semibold px-1.5 py-0.5 rounded-full', rate >= 70 ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700')}>{rate}%</span>
                      </div>
                      <div className="space-y-1.5">
                        <div className="flex justify-between text-xs"><span className="text-slate-400">Masuk</span><span className="font-bold text-slate-700">{q.masuk}</span></div>
                        <div className="flex justify-between text-xs"><span className="text-slate-400">Selesai</span><span className="font-bold text-emerald-600">{q.selesai}</span></div>
                        <div className="h-1.5 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden mt-2">
                          <motion.div initial={{ width:0 }} animate={{ width:`${rate}%` }}
                            className={cn('h-full rounded-full', rate >= 70 ? 'bg-emerald-500' : 'bg-amber-500')} />
                        </div>
                      </div>
                    </motion.div>
                  )
                })}
              </div>
            </div>
          </motion.div>
        )}

        {viewMode === 'tabel' && (
          <motion.div key="tabel" initial={{ opacity:0, y:12 }} animate={{ opacity:1, y:0 }} exit={{ opacity:0, y:-8 }} className="space-y-5">
            <TabelKategori data={kategoriData} stats={stats} />
            <TabelKota     data={kotaData}     totalAll={totalAll} />
            <TabelBulanan  data={bulananData}  tahun={tahun} stats={stats} />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Info footer */}
      <div className="flex items-start gap-3 p-4 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
        <Info className="w-4 h-4 text-slate-400 flex-shrink-0 mt-0.5" />
        <p className="text-xs text-slate-500 leading-relaxed">
          Data rekap bersumber dari sistem WBS BKKBN Provinsi Sumatera Selatan.
          <span className="text-indigo-600 dark:text-indigo-400 font-medium">
            {' '}Diperbarui: {new Date().toLocaleDateString('id-ID', { day:'2-digit', month:'long', year:'numeric' })}
          </span>
        </p>
      </div>
    </div>
  )
}
