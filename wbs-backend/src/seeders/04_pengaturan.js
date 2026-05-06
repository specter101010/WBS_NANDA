const { v4: uuidv4 } = require('uuid');

module.exports = async (db) => {
  console.log('⚙️   Seeding pengaturan_sistem...');

  const data = [
    {
      kunci: 'app_nama',
      nilai: 'WBS BKKBN Sumsel',
      tipe:  'text', grup: 'umum',
      label: 'Nama Aplikasi',
      deskripsi: 'Nama yang tampil di header dan footer',
    },
    {
      kunci: 'app_deskripsi',
      nilai: 'Whistle Blowing System BKKBN Provinsi Sumatera Selatan',
      tipe:  'text', grup: 'umum',
      label: 'Deskripsi Aplikasi',
      deskripsi: 'Deskripsi singkat aplikasi',
    },
    {
      kunci: 'kontak_email',
      nilai: 'wbs@bkkbn-sumsel.go.id',
      tipe:  'text', grup: 'kontak',
      label: 'Email WBS',
      deskripsi: 'Email kontak publik WBS',
    },
    {
      kunci: 'kontak_telepon',
      nilai: '(0711) 123-456',
      tipe:  'text', grup: 'kontak',
      label: 'Telepon WBS',
      deskripsi: 'Nomor telepon layanan WBS',
    },
    {
      kunci: 'jam_operasional',
      nilai: '08.00 - 16.00 WIB',
      tipe:  'text', grup: 'kontak',
      label: 'Jam Operasional',
      deskripsi: 'Jam layanan WBS',
    },
    {
      kunci: 'disclaimer_teks',
      nilai: 'Saya menyatakan bahwa informasi yang saya sampaikan adalah benar dan dapat dipertanggungjawabkan. Saya memahami bahwa laporan palsu dapat dikenai sanksi hukum.',
      tipe:  'text', grup: 'form',
      label: 'Teks Disclaimer',
      deskripsi: 'Teks persetujuan di form pengaduan',
    },
    {
      kunci: 'maks_file_mb',
      nilai: '10',
      tipe:  'number', grup: 'upload',
      label: 'Maks. Ukuran File (MB)',
      deskripsi: 'Batas maksimum ukuran file upload per file',
    },
    {
      kunci: 'maks_bukti_file',
      nilai: '5',
      tipe:  'number', grup: 'upload',
      label: 'Maks. Jumlah Bukti',
      deskripsi: 'Batas jumlah file bukti per pengaduan',
    },
    {
      kunci: 'auto_assign',
      nilai: 'false',
      tipe:  'boolean', grup: 'workflow',
      label: 'Auto-assign Laporan',
      deskripsi: 'Otomatis tugaskan laporan baru ke admin secara round-robin',
    },
    {
      kunci: 'notif_wa_enabled',
      nilai: 'false',
      tipe:  'boolean', grup: 'notifikasi',
      label: 'Notifikasi WhatsApp',
      deskripsi: 'Kirim notifikasi via WhatsApp ke pelapor',
    },
    {
      kunci: 'notif_email_enabled',
      nilai: 'false',
      tipe:  'boolean', grup: 'notifikasi',
      label: 'Notifikasi Email',
      deskripsi: 'Kirim email konfirmasi otomatis ke pelapor',
    },
    {
      kunci: 'batas_hari_selesai',
      nilai: '30',
      tipe:  'number', grup: 'workflow',
      label: 'Batas Hari Penyelesaian',
      deskripsi: 'Target hari maksimum penyelesaian laporan sejak diterima',
    },
    {
      kunci: 'maintenance_mode',
      nilai: 'false',
      tipe:  'boolean', grup: 'umum',
      label: 'Mode Maintenance',
      deskripsi: 'Nonaktifkan form pengaduan publik sementara',
    },
  ];

  let inserted = 0;
  for (const row of data) {
    const [exists] = await db.query(
      `SELECT id FROM pengaturan_sistem WHERE kunci = ?`, [row.kunci]
    );
    if (exists.length) {
      process.stdout.write(`   ↩  Skip: ${row.kunci}\n`);
      continue;
    }
    await db.query(
      `INSERT INTO pengaturan_sistem (id, kunci, nilai, tipe, grup, label, deskripsi)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [uuidv4(), row.kunci, row.nilai, row.tipe, row.grup, row.label, row.deskripsi]
    );
    process.stdout.write(`   ✓ ${row.kunci}\n`);
    inserted++;
  }

  console.log(`   → ${inserted} setting ditambahkan\n`);
};
