import { generateTicketNumber } from '@/lib/utils'

// ============================================
// DUMMY PENGADUAN DATA
// ============================================
export const dummyPengaduan = [
  {
    id: '1',
    nomorTiket: 'WBS-2024-1042',
    kategori: 'Gratifikasi',
    judul: 'Dugaan Penerimaan Hadiah dari Mitra Kerja',
    deskripsi: 'Terdapat dugaan bahwa oknum pegawai menerima hadiah berupa barang elektronik dari salah satu mitra kerja BKKBN Sumsel senilai lebih dari Rp5.000.000 terkait pengadaan alat kontrasepsi.',
    tanggalKejadian: '2024-10-15',
    lokasi: 'Kantor BKKBN Provinsi Sumatera Selatan, Palembang',
    status: 'Dalam Pemeriksaan',
    prioritas: 'Tinggi',
    bukti: ['dokumen_bukti_1.pdf', 'foto_bukti_1.jpg'],
    pelapor: 'Anonim',
    tanggalLapor: '2024-10-18',
    lastUpdate: '2024-11-02',
    assignedTo: 'Admin Wilayah A',
    timeline: [
      { tanggal: '2024-10-18', aksi: 'Laporan diterima', oleh: 'Sistem', status: 'Baru' },
      { tanggal: '2024-10-20', aksi: 'Laporan diverifikasi kelengkapannya', oleh: 'Admin', status: 'Diverifikasi' },
      { tanggal: '2024-11-02', aksi: 'Pemeriksaan lapangan dimulai', oleh: 'Super Admin', status: 'Dalam Pemeriksaan' },
    ]
  },
  {
    id: '2',
    nomorTiket: 'WBS-2024-0897',
    kategori: 'Pungutan Liar',
    judul: 'Pungli dalam Proses Pengajuan Tunjangan',
    deskripsi: 'Oknum staf meminta imbalan uang kepada ASN lain untuk mempercepat proses pengajuan tunjangan kinerja triwulan III tahun 2024.',
    tanggalKejadian: '2024-09-22',
    lokasi: 'Bagian Keuangan BKKBN Sumsel',
    status: 'Selesai',
    prioritas: 'Sedang',
    bukti: ['chat_screenshot.jpg', 'bukti_transfer.pdf'],
    pelapor: 'Anonim',
    tanggalLapor: '2024-09-25',
    lastUpdate: '2024-10-30',
    assignedTo: 'Admin Wilayah B',
    timeline: [
      { tanggal: '2024-09-25', aksi: 'Laporan diterima', oleh: 'Sistem', status: 'Baru' },
      { tanggal: '2024-09-27', aksi: 'Laporan diverifikasi', oleh: 'Admin', status: 'Diverifikasi' },
      { tanggal: '2024-10-10', aksi: 'Pemeriksaan dilakukan', oleh: 'Super Admin', status: 'Dalam Pemeriksaan' },
      { tanggal: '2024-10-30', aksi: 'Kasus diselesaikan dan sanksi diberikan', oleh: 'Super Admin', status: 'Selesai' },
    ]
  },
  {
    id: '3',
    nomorTiket: 'WBS-2024-1156',
    kategori: 'Pelanggaran Disiplin ASN',
    judul: 'Ketidakhadiran Tanpa Keterangan Berulang',
    deskripsi: 'Seorang ASN diketahui tidak hadir selama lebih dari 10 hari kerja dalam sebulan tanpa surat keterangan yang sah, namun absensinya tetap tercatat hadir.',
    tanggalKejadian: '2024-11-01',
    lokasi: 'Bidang Keluarga Berencana',
    status: 'Diverifikasi',
    prioritas: 'Rendah',
    bukti: ['rekap_absensi.xlsx'],
    pelapor: 'Anonim',
    tanggalLapor: '2024-11-05',
    lastUpdate: '2024-11-07',
    assignedTo: 'Admin Wilayah A',
    timeline: [
      { tanggal: '2024-11-05', aksi: 'Laporan diterima', oleh: 'Sistem', status: 'Baru' },
      { tanggal: '2024-11-07', aksi: 'Verifikasi dokumen absensi', oleh: 'Admin', status: 'Diverifikasi' },
    ]
  },
  {
    id: '4',
    nomorTiket: 'WBS-2024-0734',
    kategori: 'Benturan Kepentingan',
    judul: 'Penunjukan Langsung Vendor Milik Kerabat',
    deskripsi: 'Pejabat pengadaan barang diduga mengarahkan pengadaan logistik kepada vendor yang dimiliki oleh anggota keluarganya tanpa proses tender yang transparan.',
    tanggalKejadian: '2024-08-10',
    lokasi: 'Bagian Umum dan Pengadaan',
    status: 'Baru',
    prioritas: 'Tinggi',
    bukti: [],
    pelapor: 'Anonim',
    tanggalLapor: '2024-08-15',
    lastUpdate: '2024-08-15',
    assignedTo: null,
    timeline: [
      { tanggal: '2024-08-15', aksi: 'Laporan diterima', oleh: 'Sistem', status: 'Baru' },
    ]
  },
  {
    id: '5',
    nomorTiket: 'WBS-2024-1201',
    kategori: 'Gratifikasi',
    judul: 'Permintaan Gratifikasi dalam Mutasi Jabatan',
    deskripsi: 'Terdapat informasi bahwa oknum pejabat meminta imbalan kepada ASN yang mengajukan mutasi jabatan sebagai syarat tidak resmi untuk memuluskan proses.',
    tanggalKejadian: '2024-11-10',
    lokasi: 'Bagian Kepegawaian BKKBN Sumsel',
    status: 'Baru',
    prioritas: 'Tinggi',
    bukti: ['rekaman_audio.m4a'],
    pelapor: 'Anonim',
    tanggalLapor: '2024-11-12',
    lastUpdate: '2024-11-12',
    assignedTo: null,
    timeline: [
      { tanggal: '2024-11-12', aksi: 'Laporan diterima', oleh: 'Sistem', status: 'Baru' },
    ]
  },
]

// ============================================
// DUMMY USERS
// ============================================
export const dummyUsers = [
  { id: 'u1', nama: 'Drs. Ahmad Fauzan, M.Si', email: 'ahmad.fauzan@bkkbn.go.id', role: 'Super Admin', status: 'Aktif', lastLogin: '2024-11-13', avatar: 'AF' },
  { id: 'u2', nama: 'Siti Rahayu, S.Kom', email: 'siti.rahayu@bkkbn.go.id', role: 'Admin', status: 'Aktif', lastLogin: '2024-11-13', avatar: 'SR' },
  { id: 'u3', nama: 'Budi Santoso, SE', email: 'budi.santoso@bkkbn.go.id', role: 'Admin', status: 'Aktif', lastLogin: '2024-11-12', avatar: 'BS' },
  { id: 'u4', nama: 'Dewi Lestari, SKM', email: 'dewi.lestari@bkkbn.go.id', role: 'Admin', status: 'Nonaktif', lastLogin: '2024-10-20', avatar: 'DL' },
]

// ============================================
// DASHBOARD STATS
// ============================================
export const dashboardStats = {
  totalPengaduan: 47,
  baru: 8,
  diverifikasi: 5,
  dalamPemeriksaan: 12,
  selesai: 19,
  ditolak: 3,
  bulanIni: 14,
  rataWaktuPenyelesaian: 12, // hari
}

// ============================================
// CHART DATA - Monthly trend
// ============================================
export const monthlyTrendData = [
  { bulan: 'Jun', pengaduan: 6, selesai: 4 },
  { bulan: 'Jul', pengaduan: 8, selesai: 6 },
  { bulan: 'Agt', pengaduan: 11, selesai: 7 },
  { bulan: 'Sep', pengaduan: 7, selesai: 9 },
  { bulan: 'Okt', pengaduan: 13, selesai: 8 },
  { bulan: 'Nov', pengaduan: 14, selesai: 5 },
]

// ============================================
// CHART DATA - By category
// ============================================
export const categoryData = [
  { kategori: 'Gratifikasi', jumlah: 18, fill: '#4f46e5' },
  { kategori: 'Pungli', jumlah: 12, fill: '#f59e0b' },
  { kategori: 'Benturan Kepentingan', jumlah: 8, fill: '#06b6d4' },
  { kategori: 'Disiplin ASN', jumlah: 6, fill: '#22c55e' },
  { kategori: 'Lainnya', jumlah: 3, fill: '#94a3b8' },
]

// ============================================
// STATUS CATEGORIES
// ============================================
export const statusList = [
  { id: 's1', nama: 'Baru', warna: '#3b82f6', deskripsi: 'Laporan baru masuk belum ditindaklanjuti' },
  { id: 's2', nama: 'Diverifikasi', warna: '#6366f1', deskripsi: 'Laporan telah diverifikasi kelengkapannya' },
  { id: 's3', nama: 'Dalam Pemeriksaan', warna: '#f59e0b', deskripsi: 'Laporan sedang dalam proses pemeriksaan' },
  { id: 's4', nama: 'Selesai', warna: '#22c55e', deskripsi: 'Proses penanganan selesai' },
  { id: 's5', nama: 'Ditolak', warna: '#ef4444', deskripsi: 'Laporan tidak memenuhi syarat atau tidak terbukti' },
]

// ============================================
// KATEGORI PELANGGARAN
// ============================================
export const kategoriList = [
  { id: 'k1', nama: 'Gratifikasi', deskripsi: 'Pemberian atau penerimaan hadiah yang berkaitan dengan jabatan', ikon: '🎁', aktif: true },
  { id: 'k2', nama: 'Pungutan Liar', deskripsi: 'Permintaan imbalan tidak resmi untuk pelayanan atau proses tertentu', ikon: '💰', aktif: true },
  { id: 'k3', nama: 'Benturan Kepentingan', deskripsi: 'Keadaan yang mempengaruhi objektivitas dalam pengambilan keputusan', ikon: '⚖️', aktif: true },
  { id: 'k4', nama: 'Pelanggaran Disiplin ASN', deskripsi: 'Pelanggaran terhadap aturan disiplin aparatur sipil negara', ikon: '📋', aktif: true },
  { id: 'k5', nama: 'Korupsi', deskripsi: 'Penyalahgunaan wewenang untuk kepentingan pribadi atau kelompok', ikon: '⚠️', aktif: true },
  { id: 'k6', nama: 'Lainnya', deskripsi: 'Pelanggaran lain yang tidak termasuk kategori di atas', ikon: '📌', aktif: true },
]

// ============================================
// REKAP DATA - For reports
// ============================================
export const rekapData = {
  perKategori: [
    { kategori: 'Gratifikasi', baru: 3, diverifikasi: 2, dalamPemeriksaan: 5, selesai: 7, ditolak: 1, total: 18 },
    { kategori: 'Pungutan Liar', baru: 2, diverifikasi: 1, dalamPemeriksaan: 3, selesai: 5, ditolak: 1, total: 12 },
    { kategori: 'Benturan Kepentingan', baru: 2, diverifikasi: 1, dalamPemeriksaan: 2, selesai: 3, ditolak: 0, total: 8 },
    { kategori: 'Disiplin ASN', baru: 1, diverifikasi: 1, dalamPemeriksaan: 2, selesai: 2, ditolak: 0, total: 6 },
    { kategori: 'Lainnya', baru: 0, diverifikasi: 0, dalamPemeriksaan: 0, selesai: 2, ditolak: 1, total: 3 },
  ]
}

// ============================================
// ALUR PENGADUAN STEPS (for landing/info page)
// ============================================
export const alurPengaduan = [
  { step: 1, judul: 'Isi Formulir', deskripsi: 'Lengkapi formulir pengaduan dengan informasi yang Anda ketahui secara jelas dan jujur.' },
  { step: 2, judul: 'Unggah Bukti', deskripsi: 'Sertakan dokumen, foto, atau bukti lain yang mendukung laporan Anda.' },
  { step: 3, judul: 'Kirim Laporan', deskripsi: 'Laporan Anda akan diterima dan mendapatkan nomor tiket untuk pelacakan.' },
  { step: 4, judul: 'Verifikasi', deskripsi: 'Tim admin akan memverifikasi kelengkapan dan keabsahan laporan Anda.' },
  { step: 5, judul: 'Pemeriksaan', deskripsi: 'Laporan yang terverifikasi akan diteruskan untuk proses pemeriksaan lebih lanjut.' },
  { step: 6, judul: 'Tindak Lanjut', deskripsi: 'Hasil pemeriksaan dan tindakan yang diambil akan diinformasikan sesuai ketentuan.' },
]
