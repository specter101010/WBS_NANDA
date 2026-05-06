const db = require('../config/database');

/**
 * Simpan log aktivitas admin ke tabel activity_log
 * Bisa dipanggil langsung dari controller atau dipakai sebagai middleware
 */
const logActivity = async (userId, aksi, detail = null, req = null) => {
  try {
    const ip     = req ? (req.ip || req.headers['x-forwarded-for']) : null;
    const device = req ? req.headers['user-agent'] : null;

    await db.query(
      `INSERT INTO activity_log (user_id, aksi, detail, ip_address, device)
       VALUES (?, ?, ?, ?, ?)`,
      [userId, aksi, detail ? JSON.stringify(detail) : null, ip, device]
    );
  } catch (err) {
    // Jangan sampai gagal log merusak flow utama
    console.error('⚠️  Gagal simpan activity log:', err.message);
  }
};

module.exports = { logActivity };
