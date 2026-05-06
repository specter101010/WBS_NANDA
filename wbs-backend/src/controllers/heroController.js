const { v4: uuidv4 } = require('uuid');
const db   = require('../config/database');
const res_ = require('../utils/response');
const { logActivity } = require('../middleware/activityLogger');

/**
 * GET /api/hero  (publik)
 */
const getAll = async (req, res, next) => {
  try {
    const [rows] = await db.query(
      `SELECT id, judul, url, urutan
       FROM hero_images
       WHERE aktif = 1 AND deleted_at IS NULL
       ORDER BY urutan ASC`
    );
    return res_.ok(res, rows);
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/hero/all  (admin — termasuk nonaktif)
 */
const getAllAdmin = async (req, res, next) => {
  try {
    const [rows] = await db.query(
      `SELECT * FROM hero_images WHERE deleted_at IS NULL ORDER BY urutan ASC`
    );
    return res_.ok(res, rows);
  } catch (err) {
    next(err);
  }
};

/**
 * POST /api/hero  (superadmin)
 */
const create = async (req, res, next) => {
  try {
    const { judul, url, urutan = 0, aktif = 1 } = req.body;
    const id = uuidv4();
    await db.query(
      `INSERT INTO hero_images (id, judul, url, urutan, aktif) VALUES (?, ?, ?, ?, ?)`,
      [id, judul, url, urutan, aktif ? 1 : 0]
    );
    await logActivity(req.user.id, `Tambah hero image: ${judul}`, null, req);
    return res_.created(res, { id, judul, url });
  } catch (err) {
    next(err);
  }
};

/**
 * PUT /api/hero/:id
 */
const update = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { judul, url, urutan, aktif } = req.body;

    const updates = [];
    const params  = [];
    if (judul  !== undefined) { updates.push('judul = ?');  params.push(judul); }
    if (url    !== undefined) { updates.push('url = ?');    params.push(url); }
    if (urutan !== undefined) { updates.push('urutan = ?'); params.push(urutan); }
    if (aktif  !== undefined) { updates.push('aktif = ?');  params.push(aktif ? 1 : 0); }

    if (!updates.length) return res_.badRequest(res, 'Tidak ada field yang diupdate');

    params.push(id);
    const [result] = await db.query(
      `UPDATE hero_images SET ${updates.join(', ')} WHERE id = ? AND deleted_at IS NULL`,
      params
    );
    if (!result.affectedRows) return res_.notFound(res, 'Hero image tidak ditemukan');

    await logActivity(req.user.id, `Update hero image ${id}`, null, req);
    return res_.ok(res, null, 'Hero image berhasil diperbarui');
  } catch (err) {
    next(err);
  }
};

/**
 * DELETE /api/hero/:id  (soft delete)
 */
const remove = async (req, res, next) => {
  try {
    const [result] = await db.query(
      `UPDATE hero_images SET deleted_at = NOW() WHERE id = ? AND deleted_at IS NULL`,
      [req.params.id]
    );
    if (!result.affectedRows) return res_.notFound(res, 'Hero image tidak ditemukan');
    await logActivity(req.user.id, `Hapus hero image ${req.params.id}`, null, req);
    return res_.ok(res, null, 'Hero image berhasil dihapus');
  } catch (err) {
    next(err);
  }
};

module.exports = { getAll, getAllAdmin, create, update, remove };
