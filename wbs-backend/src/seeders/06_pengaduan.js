const { v4: uuidv4 } = require('uuid');

/**
 * Seed sample pengaduan beserta data lengkap:
 * pelapor, detail_laporan, checklist_verifikasi, tracking_status
 *
 * Data ini realistis untuk keperluan dev/demo — JANGAN dipakai di production.
 */
module.exports = async (db) => {
  console.log('📋  Seeding pengaduan (sample data)...');

  // Ambil ID kategori & kota dari DB
  const [kategoris] = await db.query(
    `SELECT id, nama FROM kategori_pengaduan WHERE deleted_at IS NULL AND aktif = 1`
  );
  const [kotas] = await db.query(
    `SELECT id, nama FROM kota_kabupaten WHERE aktif = 1`
  );
  const [admins] = await db.query(
    `SELECT id, nama FROM users WHERE deleted_at IS NULL AND status = 'aktif'`
  );

  if (!kategoris.length || !kotas.length || !admins.length) {
    console.log('   ⚠️  Skip: kategori / kota / user belum ada. Jalankan seeder 01-03 dulu.\n');
    return;
  }

  const getKategori = (nama) => kategoris.find(k => k.nama.includes(nama)) || kategoris[0];
  const getKota     = (nama) => kotas.find(k => k.nama.includes(nama))     || kotas[0];
  const getSuperadmin = () => admins.find(a => a.nama.includes('Fauzan'))  || admins[0];
  const getAdmin      = () => admins.find(a => a.nama.includes('Rahayu')) || admins[admins.length - 1];

  const samples = [
    /* ── 1. Baru / unverified ── */
    {
      nomor_tiket: `WBS-${new Date().getFullYear()}-0001`,
      judul:       'Dugaan Pungutan Liar Pengurusan Surat Keterangan',
      status:      'Baru',
      status_verif: 'unverified',
      prioritas:   'Sedang',
      kategori:    'Pungutan Liar',
      assigned_to: null,
      created_offset_days: -2,
      pelapor: {
        email:        'anonim01@gmail.com',
        nama_lengkap: 'Ahmad Wijaya',
        alamat:       'Jl. Merdeka No. 12, Palembang',
        no_hp:        '081234567890',
      },
      detail: {
        nama_terlapor:    'Oknum Staf Pelayanan (inisial AS)',
        jabatan_terlapor: 'Staf Administrasi',
        lokasi_kejadian:  'Kantor Kecamatan Ilir Timur I, Palembang',
        kota:             'Palembang',
        tanggal_kejadian: '2026-03-15',
        uraian_kejadian:  'Pelapor diminta membayar sejumlah uang di luar biaya resmi untuk pengurusan surat keterangan domisili. Oknum tersebut meminta Rp 150.000 padahal biaya resmi tertera Rp 0 (gratis). Kejadian berlangsung pada pagi hari sekitar pukul 09.00 WIB. Pelapor memiliki bukti kwitansi tidak resmi.',
      },
    },

    /* ── 2. Diverifikasi / pending ── */
    {
      nomor_tiket: `WBS-${new Date().getFullYear()}-0002`,
      judul:       'Indikasi Gratifikasi Pengadaan Alat Kontrasepsi',
      status:      'Diverifikasi',
      status_verif: 'pending',
      prioritas:   'Tinggi',
      kategori:    'Gratifikasi',
      assigned_to: 'admin',
      created_offset_days: -7,
      pelapor: {
        email:        'pelapor02@yahoo.com',
        nama_lengkap: 'Sari Melati',
        alamat:       'Jl. Sudirman Blok C No.5, Prabumulih',
        no_hp:        '082198765432',
      },
      detail: {
        nama_terlapor:    'Bpk. RT (inisial)',
        jabatan_terlapor: 'Kepala Seksi Pengadaan',
        lokasi_kejadian:  'Kantor BKKBN Kab. Prabumulih',
        kota:             'Prabumulih',
        tanggal_kejadian: '2026-03-01',
        uraian_kejadian:  'Pelapor mengetahui adanya dugaan pemberian imbalan berupa uang tunai kepada pejabat pengadaan dari rekanan pemenang tender alat kontrasepsi. Nilai gratifikasi diduga mencapai 5% dari nilai kontrak senilai Rp 800 juta. Pelapor memiliki dokumen percakapan sebagai bukti.',
      },
      checklist: {
        kelengkapan_data:    1,
        keabsahan_identitas: 1,
        relevansi_kategori:  1,
        bukti_cukup:         0,
        bukan_duplikat:      1,
        catatan_verifikator: 'Bukti dokumen masih kurang lengkap. Perlu klarifikasi lebih lanjut.',
      },
    },

    /* ── 3. Dalam Pemeriksaan / verified ── */
    {
      nomor_tiket: `WBS-${new Date().getFullYear()}-0003`,
      judul:       'Pelanggaran Disiplin ASN: Tidak Masuk Kerja Tanpa Keterangan',
      status:      'Dalam Pemeriksaan',
      status_verif: 'verified',
      prioritas:   'Rendah',
      kategori:    'Pelanggaran Disiplin ASN',
      assigned_to: 'verifikator',
      created_offset_days: -14,
      pelapor: {
        email:        'pelapor03@gmail.com',
        nama_lengkap: 'Hendra Kurniawan',
        alamat:       'Perumahan Griya Asri No. 23, Muara Enim',
        no_hp:        '083112345678',
      },
      detail: {
        nama_terlapor:    'Inisial: DS',
        jabatan_terlapor: 'Penyuluh KB Ahli Muda',
        lokasi_kejadian:  'Kantor BKKBN Kab. Muara Enim',
        kota:             'Muara Enim',
        tanggal_kejadian: '2026-02-10',
        uraian_kejadian:  'ASN yang bersangkutan sering tidak hadir ke kantor tanpa keterangan resmi. Dalam 30 hari terakhir tercatat tidak masuk sebanyak 12 hari tanpa izin. Rekan kerja sudah beberapa kali menegur namun tidak diindahkan. Kondisi ini mengganggu pelayanan masyarakat di wilayah tersebut.',
      },
      checklist: {
        kelengkapan_data:    1,
        keabsahan_identitas: 1,
        relevansi_kategori:  1,
        bukti_cukup:         1,
        bukan_duplikat:      1,
        catatan_verifikator: 'Semua checklist terpenuhi. Laporan siap diperiksa lebih lanjut.',
        hasil_pemeriksaan:   'Sedang dilakukan pemanggilan dan klarifikasi kepada terlapor.',
      },
    },

    /* ── 4. Selesai / verified ── */
    {
      nomor_tiket: `WBS-${new Date().getFullYear()}-0004`,
      judul:       'Benturan Kepentingan dalam Seleksi Penerima Bantuan',
      status:      'Selesai',
      status_verif: 'verified',
      prioritas:   'Tinggi',
      kategori:    'Benturan Kepentingan',
      assigned_to: 'pemeriksa',
      created_offset_days: -30,
      pelapor: {
        email:        'pelapor04@hotmail.com',
        nama_lengkap: 'Nurul Hidayah',
        alamat:       'Jl. A. Yani No. 88, Lahat',
        no_hp:        '085312345678',
      },
      detail: {
        nama_terlapor:    'Ibu YS (inisial)',
        jabatan_terlapor: 'Koordinator Program Keluarga Berencana',
        lokasi_kejadian:  'Kantor BKKBN Kab. Lahat',
        kota:             'Lahat',
        tanggal_kejadian: '2026-01-20',
        uraian_kejadian:  'Pejabat yang bertanggung jawab dalam seleksi penerima bantuan alat kontrasepsi gratis memasukkan nama-nama keluarga dekatnya sebagai penerima manfaat tanpa memenuhi kriteria yang ditetapkan. Terdapat 7 orang anggota keluarga terlapor yang tercantum dalam daftar penerima. Pelapor menyertakan fotokopi dokumen penerima bantuan sebagai bukti.',
      },
      checklist: {
        kelengkapan_data:    1,
        keabsahan_identitas: 1,
        relevansi_kategori:  1,
        bukti_cukup:         1,
        bukan_duplikat:      1,
        catatan_verifikator: 'Laporan valid dan bukti lengkap.',
        hasil_pemeriksaan:   'Terlapor terbukti melanggar. Telah diberikan sanksi administratif berupa penurunan pangkat sesuai PP No. 94 Tahun 2021. Penerima bantuan yang tidak berhak telah diganti.',
      },
    },

    /* ── 5. Ditolak / rejected ── */
    {
      nomor_tiket: `WBS-${new Date().getFullYear()}-0005`,
      judul:       'Laporan Tidak Jelas Tanpa Identitas Terlapor',
      status:      'Ditolak',
      status_verif: 'rejected',
      prioritas:   'Rendah',
      kategori:    'Pungutan Liar',
      assigned_to: null,
      created_offset_days: -5,
      pelapor: {
        email:        'anonimx@gmail.com',
        nama_lengkap: 'Tidak Mau Menyebut Nama',
        alamat:       'Tidak diketahui',
        no_hp:        '08000000000',
      },
      detail: {
        nama_terlapor:    'Tidak diketahui',
        jabatan_terlapor: null,
        lokasi_kejadian:  'Entah dimana',
        kota:             'Palembang',
        tanggal_kejadian: '2026-03-01',
        uraian_kejadian:  'Ada pungutan liar tapi saya tidak mau menyebutkan detailnya karena takut. Tolong diselidiki saja.',
      },
      checklist: {
        kelengkapan_data:    0,
        keabsahan_identitas: 0,
        relevansi_kategori:  1,
        bukti_cukup:         0,
        bukan_duplikat:      1,
        catatan_verifikator: 'Laporan tidak memenuhi syarat minimum: identitas terlapor tidak ada, uraian tidak jelas, tidak ada bukti.',
      },
    },

    /* ── 6. Baru / unverified (laporan baru hari ini) ── */
    {
      nomor_tiket: `WBS-${new Date().getFullYear()}-0006`,
      judul:       'Dugaan Korupsi Pengadaan Seragam Pegawai BKKBN',
      status:      'Baru',
      status_verif: 'unverified',
      prioritas:   'Tinggi',
      kategori:    'Korupsi Pengadaan',
      assigned_to: null,
      created_offset_days: 0,
      pelapor: {
        email:        'informan06@gmail.com',
        nama_lengkap: 'Bambang Setiawan',
        alamat:       'Jl. Veteran No. 45, Palembang',
        no_hp:        '087712345678',
      },
      detail: {
        nama_terlapor:    'Inisial: MH',
        jabatan_terlapor: 'Pejabat Pembuat Komitmen (PPK)',
        lokasi_kejadian:  'Kantor BKKBN Provinsi Sumatera Selatan, Palembang',
        kota:             'Palembang',
        tanggal_kejadian: '2026-04-01',
        uraian_kejadian:  'Pelapor menduga terjadi penggelembungan harga dalam pengadaan seragam pegawai. Harga per setel seragam yang tercantum dalam dokumen pengadaan sebesar Rp 850.000 sementara harga pasar untuk kualitas yang sama hanya berkisar Rp 400.000 - Rp 500.000. Selisih harga diduga mengalir ke oknum PPK dan rekanan. Total pengadaan untuk 200 pegawai.',
      },
    },
  ];

  let inserted = 0;

  for (const s of samples) {
    // Skip jika nomor tiket sudah ada
    const [exists] = await db.query(
      `SELECT id FROM pengaduan WHERE nomor_tiket = ?`, [s.nomor_tiket]
    );
    if (exists.length) {
      process.stdout.write(`   ↩  Skip (sudah ada): ${s.nomor_tiket}\n`);
      continue;
    }

    const pengaduanId = uuidv4();
    const kategoriRow = getKategori(s.kategori);
    const kotaRow     = getKota(s.detail.kota);

    // Tentukan assigned_to
    let assignedId = null;
    if (s.assigned_to === 'admin')       assignedId = getAdmin()?.id;
    if (s.assigned_to === 'verifikator') assignedId = admins.find(a => a.nama.includes('Budi'))?.id || getAdmin()?.id;
    if (s.assigned_to === 'pemeriksa')   assignedId = admins.find(a => a.nama.includes('Dewi'))?.id || getAdmin()?.id;

    // Tanggal relatif
    const createdAt = new Date();
    createdAt.setDate(createdAt.getDate() + s.created_offset_days);
    const createdAtStr = createdAt.toISOString().slice(0, 19).replace('T', ' ');

    const verifikatorId = getSuperadmin()?.id;

    // 1. Insert pengaduan
    await db.query(
      `INSERT INTO pengaduan
         (id, nomor_tiket, kategori_id, judul, status, status_verif, prioritas, assigned_to, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        pengaduanId, s.nomor_tiket, kategoriRow.id,
        s.judul, s.status, s.status_verif, s.prioritas,
        assignedId, createdAtStr, createdAtStr,
      ]
    );

    // 2. Insert pelapor
    await db.query(
      `INSERT INTO pelapor (pengaduan_id, email, nama_lengkap, alamat, no_hp)
       VALUES (?, ?, ?, ?, ?)`,
      [pengaduanId, s.pelapor.email, s.pelapor.nama_lengkap, s.pelapor.alamat, s.pelapor.no_hp]
    );

    // 3. Insert detail laporan
    await db.query(
      `INSERT INTO detail_laporan
         (pengaduan_id, nama_terlapor, jabatan_terlapor, lokasi_kejadian,
          kota_kabupaten_id, tanggal_kejadian, uraian_kejadian)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        pengaduanId,
        s.detail.nama_terlapor,
        s.detail.jabatan_terlapor || null,
        s.detail.lokasi_kejadian,
        kotaRow.id,
        s.detail.tanggal_kejadian,
        s.detail.uraian_kejadian,
      ]
    );

    // 4. Insert checklist (selalu ada karena trigger, tapi kita UPDATE kalau ada data)
    // Tunggu sebentar agar trigger sempat jalan, lalu update jika ada data checklist
    if (s.checklist) {
      await db.query(
        `UPDATE checklist_verifikasi SET
           kelengkapan_data    = ?,
           keabsahan_identitas = ?,
           relevansi_kategori  = ?,
           bukti_cukup         = ?,
           bukan_duplikat      = ?,
           catatan_verifikator = ?,
           hasil_pemeriksaan   = ?,
           diverifikasi_oleh   = ?,
           diverifikasi_pada   = ?
         WHERE pengaduan_id = ?`,
        [
          s.checklist.kelengkapan_data    ?? 0,
          s.checklist.keabsahan_identitas ?? 0,
          s.checklist.relevansi_kategori  ?? 0,
          s.checklist.bukti_cukup         ?? 0,
          s.checklist.bukan_duplikat      ?? 0,
          s.checklist.catatan_verifikator ?? null,
          s.checklist.hasil_pemeriksaan   ?? null,
          verifikatorId,
          createdAtStr,
          pengaduanId,
        ]
      );
    }

    // 5. Tambah tracking sesuai status
    if (s.status !== 'Baru') {
      const trackingSteps = buildTracking(s.status, assignedId, verifikatorId, createdAt);
      for (const step of trackingSteps) {
        await db.query(
          `INSERT INTO tracking_status
             (pengaduan_id, status_lama, status_baru, aksi, assigned_to, diubah_oleh, created_at)
           VALUES (?, ?, ?, ?, ?, ?, ?)`,
          [pengaduanId, step.lama, step.baru, step.aksi, step.assigned, step.oleh, step.tgl]
        );
      }
    }

    process.stdout.write(`   ✓ [${s.status.padEnd(18)}] ${s.nomor_tiket} — ${s.judul.slice(0, 45)}...\n`);
    inserted++;
  }

  console.log(`   → ${inserted} pengaduan ditambahkan\n`);
};

/* ─── Helper: buat langkah tracking berdasarkan status akhir ─── */
function buildTracking(status, assignedId, adminId, baseDate) {
  const steps = [];
  const d = (offsetHours) => {
    const dt = new Date(baseDate);
    dt.setHours(dt.getHours() + offsetHours);
    return dt.toISOString().slice(0, 19).replace('T', ' ');
  };

  if (['Diverifikasi', 'Dalam Pemeriksaan', 'Selesai', 'Ditolak'].includes(status)) {
    steps.push({
      lama: 'Baru', baru: 'Diverifikasi',
      aksi: 'Laporan telah diverifikasi oleh admin',
      assigned: assignedId, oleh: adminId, tgl: d(2),
    });
  }
  if (['Dalam Pemeriksaan', 'Selesai'].includes(status)) {
    steps.push({
      lama: 'Diverifikasi', baru: 'Dalam Pemeriksaan',
      aksi: 'Laporan masuk tahap pemeriksaan',
      assigned: assignedId, oleh: adminId, tgl: d(5),
    });
  }
  if (status === 'Selesai') {
    steps.push({
      lama: 'Dalam Pemeriksaan', baru: 'Selesai',
      aksi: 'Pemeriksaan selesai. Sanksi telah diberikan kepada terlapor.',
      assigned: assignedId, oleh: adminId, tgl: d(24),
    });
  }
  if (status === 'Ditolak') {
    steps.push({
      lama: 'Diverifikasi', baru: 'Ditolak',
      aksi: 'Laporan ditolak karena tidak memenuhi persyaratan minimum.',
      assigned: null, oleh: adminId, tgl: d(3),
    });
  }

  return steps;
}
