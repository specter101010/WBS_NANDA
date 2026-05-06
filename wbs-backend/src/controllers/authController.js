const bcrypt = require('bcryptjs');
const jwt    = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');
const db     = require('../config/database');
const res_   = require('../utils/response');
const { logActivity } = require('../middleware/activityLogger');

/* ─── Helpers ─── */

const signToken = (userId) =>
  jwt.sign({ sub: userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '8h',
  });

const safeUser = (u) => ({
  id:        u.id,
  email:     u.email,
  nama:      u.nama,
  nip:       u.nip,
  jabatan:   u.jabatan,
  unit_kerja: u.unit_kerja,
  role:      u.role,
  avatar_path: u.avatar_path,
  status:    u.status,
});

/* ─── Controllers ─── */

/**
 * POST /api/auth/login
 */
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const [rows] = await db.query(
      `SELECT * FROM users WHERE email = ? AND deleted_at IS NULL LIMIT 1`,
      [email]
    );

    if (!rows.length) {
      return res_.unauthorized(res, 'Email atau password salah');
    }

    const user = rows[0];

    if (user.status !== 'aktif') {
      return res_.forbidden(res, 'Akun Anda dinonaktifkan. Hubungi superadmin.');
    }

    const match = await bcrypt.compare(password, user.password_hash);
    if (!match) {
      return res_.unauthorized(res, 'Email atau password salah');
    }

    const token = signToken(user.id);
    const expiresAt = new Date(Date.now() + 8 * 60 * 60 * 1000); // 8 jam

    // Simpan sesi
    await db.query(
      `INSERT INTO sessions (user_id, token, device, ip_address, is_current, expires_at)
       VALUES (?, ?, ?, ?, 1, ?)`,
      [
        user.id,
        token,
        req.headers['user-agent'] || null,
        req.ip || null,
        expiresAt,
      ]
    );

    // Update last_login
    await db.query(`UPDATE users SET last_login = NOW() WHERE id = ?`, [user.id]);

    await logActivity(user.id, 'Login ke dashboard', { email }, req);

    return res_.ok(res, { token, user: safeUser(user) }, 'Login berhasil');
  } catch (err) {
    next(err);
  }
};

/**
 * POST /api/auth/logout
 */
const logout = async (req, res, next) => {
  try {
    await db.query(`DELETE FROM sessions WHERE token = ?`, [req.token]);
    await logActivity(req.user.id, 'Logout dari dashboard', null, req);
    return res_.ok(res, null, 'Logout berhasil');
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/auth/me
 */
const me = async (req, res, next) => {
  try {
    const [rows] = await db.query(
      `SELECT id, email, nama, nip, jabatan, unit_kerja, role, avatar_path,
              status, email_alt, no_hp, alamat, two_fa_enabled, last_login, created_at
       FROM users WHERE id = ? AND deleted_at IS NULL`,
      [req.user.id]
    );
    if (!rows.length) return res_.notFound(res, 'User tidak ditemukan');
    return res_.ok(res, rows[0]);
  } catch (err) {
    next(err);
  }
};

/**
 * PUT /api/auth/change-password
 */
const changePassword = async (req, res, next) => {
  try {
    const { password_lama, password_baru } = req.body;

    const [rows] = await db.query(
      `SELECT password_hash FROM users WHERE id = ?`,
      [req.user.id]
    );
    const user = rows[0];

    const match = await bcrypt.compare(password_lama, user.password_hash);
    if (!match) return res_.badRequest(res, 'Password lama tidak sesuai');

    const hash = await bcrypt.hash(password_baru, 12);
    await db.query(`UPDATE users SET password_hash = ? WHERE id = ?`, [hash, req.user.id]);

    // Hapus semua sesi lain (logout semua device)
    await db.query(`DELETE FROM sessions WHERE user_id = ? AND token != ?`, [req.user.id, req.token]);

    await logActivity(req.user.id, 'Ganti password', null, req);
    return res_.ok(res, null, 'Password berhasil diubah');
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/auth/sessions
 * Daftar sesi aktif user
 */
const getSessions = async (req, res, next) => {
  try {
    const [rows] = await db.query(
      `SELECT id, device, ip_address, lokasi, is_current, expires_at, created_at
       FROM sessions
       WHERE user_id = ? AND expires_at > NOW()
       ORDER BY created_at DESC`,
      [req.user.id]
    );
    return res_.ok(res, rows);
  } catch (err) {
    next(err);
  }
};

/**
 * DELETE /api/auth/sessions/:sessionId
 */
const revokeSession = async (req, res, next) => {
  try {
    const { sessionId } = req.params;
    const [result] = await db.query(
      `DELETE FROM sessions WHERE id = ? AND user_id = ?`,
      [sessionId, req.user.id]
    );
    if (!result.affectedRows) return res_.notFound(res, 'Sesi tidak ditemukan');
    return res_.ok(res, null, 'Sesi berhasil dicabut');
  } catch (err) {
    next(err);
  }
};

module.exports = { login, logout, me, changePassword, getSessions, revokeSession };
