const { v4: uuidv4 } = require('uuid');
const db   = require('../config/database');
const res_ = require('../utils/response');

/**
 * GET /api/kota  (publik)
 */
const getAll = async (req, res, next) => {
  try {
    const [rows] = await db.query(
      `SELECT id, nama FROM kota_kabupaten WHERE aktif = 1 ORDER BY nama`
    );
    return res_.ok(res, rows);
  } catch (err) {
    next(err);
  }
};

/**
 * POST /api/kota  (superadmin)
 */
const create = async (req, res, next) => {
  try {
    const { nama } = req.body;
    const id = uuidv4();
    await db.query(`INSERT INTO kota_kabupaten (id, nama) VALUES (?, ?)`, [id, nama]);
    return res_.created(res, { id, nama });
  } catch (err) {
    next(err);
  }
};

/**
 * DELETE /api/kota/:id  (superadmin)
 */
const remove = async (req, res, next) => {
  try {
    const [result] = await db.query(
      `UPDATE kota_kabupaten SET aktif = 0 WHERE id = ?`, [req.params.id]
    );
    if (!result.affectedRows) return res_.notFound(res, 'Kota tidak ditemukan');
    return res_.ok(res, null, 'Kota berhasil dinonaktifkan');
  } catch (err) {
    next(err);
  }
};

module.exports = { getAll, create, remove };
