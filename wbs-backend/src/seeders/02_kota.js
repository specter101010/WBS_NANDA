const { v4: uuidv4 } = require('uuid');

module.exports = async (db) => {
  console.log('🏙️   Seeding kota_kabupaten...');

  const data = [
    'Palembang',
    'Prabumulih',
    'Pagar Alam',
    'Lubuklinggau',
    'Ogan Komering Ulu',
    'Ogan Komering Ilir',
    'Muara Enim',
    'Lahat',
    'Musi Rawas',
    'Musi Banyuasin',
    'Banyuasin',
    'Ogan Ilir',
    'Ogan Komering Ulu Timur',
    'Ogan Komering Ulu Selatan',
    'Empat Lawang',
    'Penukal Abab Lematang Ilir',
    'Musi Rawas Utara',
  ];

  let inserted = 0;
  for (const nama of data) {
    const [exists] = await db.query(
      `SELECT id FROM kota_kabupaten WHERE nama = ?`, [nama]
    );
    if (exists.length) {
      process.stdout.write(`   ↩  Skip: ${nama}\n`);
      continue;
    }
    await db.query(
      `INSERT INTO kota_kabupaten (id, nama) VALUES (?, ?)`,
      [uuidv4(), nama]
    );
    process.stdout.write(`   ✓ ${nama}\n`);
    inserted++;
  }

  console.log(`   → ${inserted} kota/kabupaten ditambahkan\n`);
};
