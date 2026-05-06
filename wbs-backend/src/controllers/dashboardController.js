const db   = require('../config/database');
const res_ = require('../utils/response');

/**
 * GET /api/dashboard/stats
 * Statistik ringkas (dari view v_dashboard_stats)
 */
const getStats = async (req, res, next) => {
  try {
    const [rows] = await db.query(`SELECT * FROM v_dashboard_stats`);
    return res_.ok(res, rows[0]);
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/dashboard/rekap-bulanan
 * Rekap pengaduan per bulan (12 bulan terakhir)
 */
const getRekapBulanan = async (req, res, next) => {
  try {
    const [rows] = await db.query(
      `SELECT * FROM v_rekap_bulanan
       WHERE bulan >= DATE_FORMAT(DATE_SUB(NOW(), INTERVAL 11 MONTH), '%Y-%m')
       ORDER BY bulan`
    );
    return res_.ok(res, rows);
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/dashboard/rekap-kategori
 */
const getRekapKategori = async (req, res, next) => {
  try {
    const [rows] = await db.query(`SELECT * FROM v_rekap_kategori`);
    return res_.ok(res, rows);
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/dashboard/rekap-kota
 */
const getRekapKota = async (req, res, next) => {
  try {
    const [rows] = await db.query(`SELECT * FROM v_rekap_kota LIMIT 20`);
    return res_.ok(res, rows);
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/dashboard/pengaduan-terbaru
 * 10 laporan terbaru untuk widget dashboard
 */
const getPengaduanTerbaru = async (req, res, next) => {
  try {
    const [rows] = await db.query(
      `SELECT
         p.id, p.nomor_tiket, p.judul, p.status, p.prioritas, p.created_at,
         k.nama AS kategori_nama, k.warna AS kategori_warna
       FROM pengaduan p
         LEFT JOIN kategori_pengaduan k ON p.kategori_id = k.id
       WHERE p.deleted_at IS NULL
       ORDER BY p.created_at DESC
       LIMIT 10`
    );
    return res_.ok(res, rows);
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/dashboard/activity-log
 * Log aktivitas admin (superadmin only)
 */
const getActivityLog = async (req, res, next) => {
  try {
    const limit = Math.min(100, parseInt(req.query.limit) || 20);
    const offset = Math.max(0, parseInt(req.query.offset) || 0);

    const [rows] = await db.query(
      `SELECT al.*, u.nama AS user_nama, u.role AS user_role
       FROM activity_log al
         LEFT JOIN users u ON al.user_id = u.id
       ORDER BY al.created_at DESC
       LIMIT ? OFFSET ?`,
      [limit, offset]
    );
    return res_.ok(res, rows);
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getStats, getRekapBulanan, getRekapKategori,
  getRekapKota, getPengaduanTerbaru, getActivityLog,
};
