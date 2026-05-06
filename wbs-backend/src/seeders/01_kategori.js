const { v4: uuidv4 } = require('uuid');

module.exports = async (db) => {
  console.log('📂  Seeding kategori_pengaduan...');

  const data = [
    { nama: 'Gratifikasi',              ikon: 'Gift',          warna: '#4f46e5' },
    { nama: 'Pungutan Liar',            ikon: 'AlertTriangle', warna: '#f59e0b' },
    { nama: 'Benturan Kepentingan',     ikon: 'Scale',         warna: '#7c3aed' },
    { nama: 'Pelanggaran Disiplin ASN', ikon: 'UserX',         warna: '#e11d48' },
    { nama: 'Korupsi Pengadaan',        ikon: 'ShoppingBag',   warna: '#dc2626' },
    { nama: 'Penyalahgunaan Wewenang',  ikon: 'Shield',        warna: '#b45309' },
    { nama: 'Manipulasi Data',          ikon: 'FileX',         warna: '#0891b2' },
    { nama: 'Pelecehan / Kekerasan',    ikon: 'AlertOctagon',  warna: '#be123c' },
  ];

  let inserted = 0;
  for (const row of data) {
    const [exists] = await db.query(
      `SELECT id FROM kategori_pengaduan WHERE nama = ? AND deleted_at IS NULL`,
      [row.nama]
    );
    if (exists.length) {
      process.stdout.write(`   ↩  Skip (sudah ada): ${row.nama}\n`);
      continue;
    }
    await db.query(
      `INSERT INTO kategori_pengaduan (id, nama, ikon, warna) VALUES (?, ?, ?, ?)`,
      [uuidv4(), row.nama, row.ikon, row.warna]
    );
    process.stdout.write(`   ✓ ${row.nama}\n`);
    inserted++;
  }

  console.log(`   → ${inserted} kategori ditambahkan\n`);
};
