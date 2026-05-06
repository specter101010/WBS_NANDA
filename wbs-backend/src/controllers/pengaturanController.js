const db   = require('../config/database');
const res_ = require('../utils/response');
const { logActivity } = require('../middleware/activityLogger');

/**
 * GET /api/pengaturan
 * Semua setting (admin)
 */
const getAll = async (req, res, next) => {
  try {
    const { grup } = req.query;
    const [rows] = await db.query(
      `SELECT kunci, nilai, tipe, grup, label, deskripsi, updated_at
       FROM pengaturan_sistem
       ${grup ? 'WHERE grup = ?' : ''}
       ORDER BY grup, label`,
      grup ? [grup] : []
    );
    return res_.ok(res, rows);
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/pengaturan/publik
 * Setting yang aman ditampilkan ke publik (tanpa auth)
 */
const getPublik = async (req, res, next) => {
  try {
    const PUBLIK_KEYS = [
      'app_nama', 'app_deskripsi', 'kontak_email',
      'kontak_telepon', 'jam_operasional', 'disclaimer_teks',
      'maks_file_mb', 'maks_bukti_file',
    ];
    const [rows] = await db.query(
      `SELECT kunci, nilai FROM pengaturan_sistem WHERE kunci IN (${PUBLIK_KEYS.map(() => '?').join(',')})`,
      PUBLIK_KEYS
    );
    // Ubah ke object key-value
    const result = {};
    rows.forEach(r => { result[r.kunci] = r.nilai; });
    return res_.ok(res, result);
  } catch (err) {
    next(err);
  }
};

/**
 * PUT /api/pengaturan
 * Update banyak setting sekaligus — body: { kunci: nilai, ... }
 * Superadmin only
 */
const updateMany = async (req, res, next) => {
  try {
    const settings = req.body; // { kunci: nilai }
    if (!settings || typeof settings !== 'object') {
      return res_.badRequest(res, 'Body harus berupa object { kunci: nilai }');
    }

    const entries = Object.entries(settings);
    if (!entries.length) return res_.badRequest(res, 'Tidak ada setting yang dikirim');

    for (const [kunci, nilai] of entries) {
      await db.query(
        `UPDATE pengaturan_sistem SET nilai = ?, updated_by = ? WHERE kunci = ?`,
        [String(nilai), req.user.id, kunci]
      );
    }

    await logActivity(req.user.id, 'Update pengaturan sistem', { keys: Object.keys(settings) }, req);
    return res_.ok(res, null, 'Pengaturan berhasil disimpan');
  } catch (err) {
    next(err);
  }
};

module.exports = { getAll, getPublik, updateMany };
