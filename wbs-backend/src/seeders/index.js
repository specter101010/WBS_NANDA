require('dotenv').config({ path: require('path').join(__dirname, '../../.env') });

const db = require('../config/database');

const seedKategori    = require('./01_kategori');
const seedKota        = require('./02_kota');
const seedUsers       = require('./03_users');
const seedPengaturan  = require('./04_pengaturan');
const seedHero        = require('./05_hero');
const seedPengaduan   = require('./06_pengaduan');

const args  = process.argv.slice(2);
const FRESH = args.includes('--fresh'); // hapus data dulu sebelum seed

const run = async () => {
  console.log('\n🌱  WBS BKKBN — Database Seeder');
  console.log('================================');
  if (FRESH) console.log('⚠️   Mode FRESH: semua data lama akan dihapus!\n');

  try {
    if (FRESH) {
      console.log('🗑️   Membersihkan tabel...');
      // Urutan penting: hapus child dulu sebelum parent
      await db.query('SET FOREIGN_KEY_CHECKS = 0');
      const tables = [
        'tracking_status', 'checklist_verifikasi', 'files',
        'detail_laporan', 'pelapor', 'pengaduan',
        'notifikasi', 'user_notif_preferences', 'sessions',
        'activity_log', 'hero_images', 'pengaturan_sistem',
        'users', 'kota_kabupaten', 'kategori_pengaduan',
      ];
      for (const t of tables) {
        await db.query(`TRUNCATE TABLE \`${t}\``);
        process.stdout.write(`   ✓ ${t}\n`);
      }
      await db.query('SET FOREIGN_KEY_CHECKS = 1');
      console.log('');
    }

    await seedKategori(db);
    await seedKota(db);
    await seedUsers(db);
    await seedPengaturan(db);
    await seedHero(db);
    await seedPengaduan(db);

    console.log('\n✅  Seeding selesai!\n');
  } catch (err) {
    console.error('\n❌  Seeding gagal:', err.message);
    console.error(err);
    process.exit(1);
  } finally {
    await db.end();
    process.exit(0);
  }
};

run();
