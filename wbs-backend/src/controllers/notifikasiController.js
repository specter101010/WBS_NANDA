const db   = require('../config/database');
const res_ = require('../utils/response');

/**
 * GET /api/notifikasi
 * Notifikasi milik user yang login
 */
const getAll = async (req, res, next) => {
  try {
    const limit  = Math.min(50, parseInt(req.query.limit) || 20);
    const hanya_belum_dibaca = req.query.belum_dibaca === '1';

    const [rows] = await db.query(
      `SELECT n.id, n.pesan, n.dibaca, n.created_at,
              p.nomor_tiket, p.judul AS pengaduan_judul
       FROM notifikasi n
         LEFT JOIN pengaduan p ON n.pengaduan_id = p.id
       WHERE n.user_id = ? ${hanya_belum_dibaca ? 'AND n.dibaca = 0' : ''}
       ORDER BY n.created_at DESC
       LIMIT ?`,
      [req.user.id, limit]
    );

    const [[{ total_belum }]] = await db.query(
      `SELECT COUNT(*) AS total_belum FROM notifikasi WHERE user_id = ? AND dibaca = 0`,
      [req.user.id]
    );

    return res_.ok(res, { notifikasi: rows, total_belum });
  } catch (err) {
    next(err);
  }
};

/**
 * PUT /api/notifikasi/:id/baca
 */
const markRead = async (req, res, next) => {
  try {
    await db.query(
      `UPDATE notifikasi SET dibaca = 1 WHERE id = ? AND user_id = ?`,
      [req.params.id, req.user.id]
    );
    return res_.ok(res, null, 'Notifikasi ditandai sudah dibaca');
  } catch (err) {
    next(err);
  }
};

/**
 * PUT /api/notifikasi/baca-semua
 */
const markAllRead = async (req, res, next) => {
  try {
    await db.query(
      `UPDATE notifikasi SET dibaca = 1 WHERE user_id = ? AND dibaca = 0`,
      [req.user.id]
    );
    return res_.ok(res, null, 'Semua notifikasi ditandai sudah dibaca');
  } catch (err) {
    next(err);
  }
};

/**
 * DELETE /api/notifikasi/:id
 */
const remove = async (req, res, next) => {
  try {
    const [result] = await db.query(
      `DELETE FROM notifikasi WHERE id = ? AND user_id = ?`,
      [req.params.id, req.user.id]
    );
    if (!result.affectedRows) return res_.notFound(res, 'Notifikasi tidak ditemukan');
    return res_.ok(res, null, 'Notifikasi dihapus');
  } catch (err) {
    next(err);
  }
};

module.exports = { getAll, markRead, markAllRead, remove };
