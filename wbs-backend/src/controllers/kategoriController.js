const { v4: uuidv4 } = require('uuid');
const db   = require('../config/database');
const res_ = require('../utils/response');
const { logActivity } = require('../middleware/activityLogger');

/**
 * GET /api/kategori  (publik)
 */
const getAll = async (req, res, next) => {
  try {
    const aktifOnly = req.query.aktif !== '0'; // default hanya aktif
    const [rows] = await db.query(
      `SELECT id, nama, ikon, warna, aktif, created_at
       FROM kategori_pengaduan
       WHERE deleted_at IS NULL ${aktifOnly ? 'AND aktif = 1' : ''}
       ORDER BY nama`
    );
    return res_.ok(res, rows);
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/kategori/:id
 */
const getOne = async (req, res, next) => {
  try {
    const [rows] = await db.query(
      `SELECT * FROM kategori_pengaduan WHERE id = ? AND deleted_at IS NULL`,
      [req.params.id]
    );
    if (!rows.length) return res_.notFound(res, 'Kategori tidak ditemukan');
    return res_.ok(res, rows[0]);
  } catch (err) {
    next(err);
  }
};

/**
 * POST /api/kategori  (superadmin)
 */
const create = async (req, res, next) => {
  try {
    const { nama, ikon, warna = '#4f46e5' } = req.body;
    const id = uuidv4();

    await db.query(
      `INSERT INTO kategori_pengaduan (id, nama, ikon, warna) VALUES (?, ?, ?, ?)`,
      [id, nama, ikon || null, warna]
    );

    await logActivity(req.user.id, `Buat kategori: ${nama}`, null, req);
    return res_.created(res, { id, nama, ikon, warna });
  } catch (err) {
    next(err);
  }
};

/**
 * PUT /api/kategori/:id
 */
const update = async (req, res, next) => {
  try {
    const { id }           = req.params;
    const { nama, ikon, warna, aktif } = req.body;

    const updates = [];
    const params  = [];
    if (nama  !== undefined) { updates.push('nama = ?');  params.push(nama); }
    if (ikon  !== undefined) { updates.push('ikon = ?');  params.push(ikon); }
    if (warna !== undefined) { updates.push('warna = ?'); params.push(warna); }
    if (aktif !== undefined) { updates.push('aktif = ?'); params.push(aktif ? 1 : 0); }

    if (!updates.length) return res_.badRequest(res, 'Tidak ada field yang diupdate');

    params.push(id);
    const [result] = await db.query(
      `UPDATE kategori_pengaduan SET ${updates.join(', ')} WHERE id = ? AND deleted_at IS NULL`,
      params
    );
    if (!result.affectedRows) return res_.notFound(res, 'Kategori tidak ditemukan');

    await logActivity(req.user.id, `Update kategori ${id}`, null, req);
    return res_.ok(res, null, 'Kategori berhasil diperbarui');
  } catch (err) {
    next(err);
  }
};

/**
 * DELETE /api/kategori/:id  (soft delete, superadmin)
 */
const remove = async (req, res, next) => {
  try {
    const { id } = req.params;
    const [result] = await db.query(
      `UPDATE kategori_pengaduan SET deleted_at = NOW() WHERE id = ? AND deleted_at IS NULL`,
      [id]
    );
    if (!result.affectedRows) return res_.notFound(res, 'Kategori tidak ditemukan');

    await logActivity(req.user.id, `Hapus kategori ${id}`, null, req);
    return res_.ok(res, null, 'Kategori berhasil dihapus');
  } catch (err) {
    next(err);
  }
};

module.exports = { getAll, getOne, create, update, remove };
