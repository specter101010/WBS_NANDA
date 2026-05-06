const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');
const path   = require('path');
const fs     = require('fs');
const db     = require('../config/database');
const res_   = require('../utils/response');
const { getPagination, buildMeta } = require('../utils/pagination');
const { logActivity }              = require('../middleware/activityLogger');

const SAFE_FIELDS = `id, email, nama, nip, jabatan, unit_kerja, role,
  avatar_path, email_alt, no_hp, alamat, status, two_fa_enabled,
  last_login, created_at, updated_at`;

/**
 * GET /api/users
 */
const getAll = async (req, res, next) => {
  try {
    const { page, limit, offset } = getPagination(req.query);
    const { role, status, q }     = req.query;

    let where  = ['deleted_at IS NULL'];
    let params = [];

    if (role)   { where.push('role = ?');   params.push(role); }
    if (status) { where.push('status = ?'); params.push(status); }
    if (q)      {
      where.push('(nama LIKE ? OR email LIKE ? OR nip LIKE ?)');
      params.push(`%${q}%`, `%${q}%`, `%${q}%`);
    }

    const whereStr = `WHERE ${where.join(' AND ')}`;

    const [[{ total }]] = await db.query(
      `SELECT COUNT(*) AS total FROM users ${whereStr}`, params
    );

    const [rows] = await db.query(
      `SELECT ${SAFE_FIELDS} FROM users ${whereStr}
       ORDER BY created_at DESC LIMIT ? OFFSET ?`,
      [...params, limit, offset]
    );

    return res_.paginated(res, rows, buildMeta(total, page, limit));
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/users/:id
 */
const getOne = async (req, res, next) => {
  try {
    const [rows] = await db.query(
      `SELECT ${SAFE_FIELDS} FROM users WHERE id = ? AND deleted_at IS NULL`,
      [req.params.id]
    );
    if (!rows.length) return res_.notFound(res, 'User tidak ditemukan');
    return res_.ok(res, rows[0]);
  } catch (err) {
    next(err);
  }
};

/**
 * POST /api/users
 * Superadmin buat user baru
 */
const createUser = async (req, res, next) => {
  try {
    const { email, password, nama, nip, jabatan, unit_kerja, role = 'admin' } = req.body;

    // Cek duplikat email
    const [[dup]] = await db.query(
      `SELECT id FROM users WHERE email = ? AND deleted_at IS NULL`, [email]
    );
    if (dup) return res_.badRequest(res, 'Email sudah digunakan');

    const hash = await bcrypt.hash(password, 12);
    const id   = uuidv4();

    await db.query(
      `INSERT INTO users (id, email, password_hash, nama, nip, jabatan, unit_kerja, role)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [id, email, hash, nama, nip || null, jabatan || null, unit_kerja || null, role]
    );

    await logActivity(req.user.id, `Buat user baru: ${email}`, { role }, req);
    return res_.created(res, { id, email, nama, role }, 'User berhasil dibuat');
  } catch (err) {
    next(err);
  }
};

/**
 * PUT /api/users/:id
 * Update profil user (superadmin atau user sendiri)
 */
const updateUser = async (req, res, next) => {
  try {
    const { id } = req.params;

    // Admin hanya bisa edit dirinya sendiri
    if (req.user.role !== 'superadmin' && req.user.id !== id) {
      return res_.forbidden(res);
    }

    const allowed = ['nama', 'nip', 'jabatan', 'unit_kerja', 'email_alt', 'no_hp', 'alamat'];
    // Superadmin boleh ubah role & status
    if (req.user.role === 'superadmin') {
      allowed.push('role', 'status');
    }

    const updates = [];
    const params  = [];
    for (const field of allowed) {
      if (req.body[field] !== undefined) {
        updates.push(`${field} = ?`);
        params.push(req.body[field]);
      }
    }

    if (!updates.length) return res_.badRequest(res, 'Tidak ada field yang diupdate');

    params.push(id);
    await db.query(`UPDATE users SET ${updates.join(', ')} WHERE id = ? AND deleted_at IS NULL`, params);

    await logActivity(req.user.id, `Update user ${id}`, { fields: allowed }, req);
    return res_.ok(res, null, 'User berhasil diperbarui');
  } catch (err) {
    next(err);
  }
};

/**
 * PUT /api/users/:id/avatar
 */
const updateAvatar = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (req.user.role !== 'superadmin' && req.user.id !== id) {
      return res_.forbidden(res);
    }

    if (!req.file) return res_.badRequest(res, 'File avatar tidak ditemukan');

    // Hapus avatar lama jika ada
    const [[user]] = await db.query(`SELECT avatar_path FROM users WHERE id = ?`, [id]);
    if (user?.avatar_path && fs.existsSync(user.avatar_path)) {
      fs.unlinkSync(user.avatar_path);
    }

    await db.query(`UPDATE users SET avatar_path = ? WHERE id = ?`, [req.file.path, id]);

    // Simpan ke tabel files juga
    await db.query(
      `INSERT INTO files (user_id, jenis, nama_file, path, ukuran, mime_type)
       VALUES (?, 'avatar', ?, ?, ?, ?)`,
      [id, req.file.originalname, req.file.path, req.file.size, req.file.mimetype]
    );

    return res_.ok(res, { avatar_path: req.file.path }, 'Avatar berhasil diperbarui');
  } catch (err) {
    next(err);
  }
};

/**
 * DELETE /api/users/:id
 * Soft delete (superadmin only)
 */
const deleteUser = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (id === req.user.id) {
      return res_.badRequest(res, 'Tidak bisa menghapus akun sendiri');
    }

    const [result] = await db.query(
      `UPDATE users SET deleted_at = NOW() WHERE id = ? AND deleted_at IS NULL`, [id]
    );
    if (!result.affectedRows) return res_.notFound(res, 'User tidak ditemukan');

    // Cabut semua sesinya
    await db.query(`DELETE FROM sessions WHERE user_id = ?`, [id]);

    await logActivity(req.user.id, `Hapus user ${id}`, null, req);
    return res_.ok(res, null, 'User berhasil dihapus');
  } catch (err) {
    next(err);
  }
};

/**
 * PUT /api/users/:id/reset-password
 * Reset password user oleh superadmin
 */
const resetPassword = async (req, res, next) => {
  try {
    const { id }           = req.params;
    const { password_baru } = req.body;

    const hash = await bcrypt.hash(password_baru, 12);
    await db.query(`UPDATE users SET password_hash = ? WHERE id = ? AND deleted_at IS NULL`, [hash, id]);

    // Logout semua sesi user tsb
    await db.query(`DELETE FROM sessions WHERE user_id = ?`, [id]);

    await logActivity(req.user.id, `Reset password user ${id}`, null, req);
    return res_.ok(res, null, 'Password berhasil direset');
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/users/:id/notif-preferences
 */
const getNotifPrefs = async (req, res, next) => {
  try {
    const [rows] = await db.query(
      `SELECT * FROM user_notif_preferences WHERE user_id = ?`, [req.params.id]
    );
    return res_.ok(res, rows[0] || null);
  } catch (err) {
    next(err);
  }
};

/**
 * PUT /api/users/:id/notif-preferences
 */
const updateNotifPrefs = async (req, res, next) => {
  try {
    const { id } = req.params;
    const fields = ['laporan_baru', 'status_update', 'verifikasi', 'laporan_selesai', 'pengguna_baru', 'email_digest'];
    const updates = [];
    const params  = [];

    for (const f of fields) {
      if (req.body[f] !== undefined) {
        updates.push(`${f} = ?`);
        params.push(req.body[f] ? 1 : 0);
      }
    }

    if (!updates.length) return res_.badRequest(res, 'Tidak ada preferensi yang diupdate');

    params.push(id);
    await db.query(
      `UPDATE user_notif_preferences SET ${updates.join(', ')} WHERE user_id = ?`, params
    );

    return res_.ok(res, null, 'Preferensi notifikasi diperbarui');
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getAll, getOne, createUser, updateUser, updateAvatar,
  deleteUser, resetPassword, getNotifPrefs, updateNotifPrefs,
};
