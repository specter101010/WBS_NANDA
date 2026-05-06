const { v4: uuidv4 } = require('uuid');

module.exports = async (db) => {
  console.log('🖼️   Seeding hero_images...');

  const data = [
    {
      judul:  'Integritas & Transparansi',
      url:    'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?w=1200&q=80',
      urutan: 1,
      aktif:  1,
    },
    {
      judul:  'Pengaduan Online 24 Jam',
      url:    'https://images.unsplash.com/photo-1450101499163-c8848c66ca85?w=1200&q=80',
      urutan: 2,
      aktif:  1,
    },
    {
      judul:  'Perlindungan Pelapor Terjamin',
      url:    'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=1200&q=80',
      urutan: 3,
      aktif:  1,
    },
    {
      judul:  'Penanganan Cepat & Profesional',
      url:    'https://images.unsplash.com/photo-1521791136064-7986c2920216?w=1200&q=80',
      urutan: 4,
      aktif:  0, // nonaktif by default
    },
  ];

  let inserted = 0;
  for (const row of data) {
    const [exists] = await db.query(
      `SELECT id FROM hero_images WHERE judul = ? AND deleted_at IS NULL`, [row.judul]
    );
    if (exists.length) {
      process.stdout.write(`   ↩  Skip: ${row.judul}\n`);
      continue;
    }
    await db.query(
      `INSERT INTO hero_images (id, judul, url, urutan, aktif) VALUES (?, ?, ?, ?, ?)`,
      [uuidv4(), row.judul, row.url, row.urutan, row.aktif]
    );
    process.stdout.write(`   ✓ [${row.aktif ? 'aktif  ' : 'nonaktif'}] ${row.judul}\n`);
    inserted++;
  }

  console.log(`   → ${inserted} hero image ditambahkan\n`);
};
