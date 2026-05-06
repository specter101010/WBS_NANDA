const { v4: uuidv4 } = require('uuid');
const bcrypt = require('bcryptjs');

module.exports = async (db) => {
  console.log('👤  Seeding users...');

  const data = [
    {
      email:      'superadmin@bkkbn.go.id',
      password:   'superadmin123',
      nama:       'Drs. Ahmad Fauzan, M.Si',
      nip:        '197805152003121002',
      jabatan:    'Kepala Bidang Advokasi dan KIE',
      unit_kerja: 'BKKBN Provinsi Sumatera Selatan',
      role:       'superadmin',
    },
    {
      email:      'admin@bkkbn.go.id',
      password:   'admin123456',
      nama:       'Siti Rahayu, S.Kom',
      nip:        '198912012015022001',
      jabatan:    'Staf IT',
      unit_kerja: 'BKKBN Provinsi Sumatera Selatan',
      role:       'admin',
    },
    {
      email:      'verifikator@bkkbn.go.id',
      password:   'verif123456',
      nama:       'Budi Santoso, S.H',
      nip:        '199001152018031001',
      jabatan:    'Staf Hukum dan Pengawasan',
      unit_kerja: 'BKKBN Provinsi Sumatera Selatan',
      role:       'admin',
    },
    {
      email:      'pemeriksa@bkkbn.go.id',
      password:   'periksa123456',
      nama:       'Dewi Kusuma, M.H',
      nip:        '198503222010122003',
      jabatan:    'Kepala Sub Bidang Pengawasan',
      unit_kerja: 'BKKBN Provinsi Sumatera Selatan',
      role:       'admin',
    },
  ];

  let inserted = 0;
  for (const u of data) {
    const [exists] = await db.query(
      `SELECT id FROM users WHERE email = ? AND deleted_at IS NULL`, [u.email]
    );
    if (exists.length) {
      process.stdout.write(`   ↩  Skip (sudah ada): ${u.email}\n`);
      continue;
    }

    const hash = await bcrypt.hash(u.password, 12);
    await db.query(
      `INSERT INTO users (id, email, password_hash, nama, nip, jabatan, unit_kerja, role)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [uuidv4(), u.email, hash, u.nama, u.nip, u.jabatan, u.unit_kerja, u.role]
    );
    process.stdout.write(`   ✓ [${u.role.padEnd(11)}] ${u.email}  (pw: ${u.password})\n`);
    inserted++;
  }

  console.log(`   → ${inserted} user ditambahkan\n`);
};
