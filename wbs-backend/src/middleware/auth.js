const jwt  = require('jsonwebtoken');
const db   = require('../config/database');
const res_ = require('../utils/response');

/**
 * Verifikasi JWT token dari header Authorization: Bearer <token>
 * Attach user ke req.user
 */
const authenticate = async (req, res, next) => {
  try {
    const header = req.headers.authorization;
    if (!header || !header.startsWith('Bearer ')) {
      return res_.unauthorized(res, 'Token tidak ditemukan');
    }

    const token = header.split(' ')[1];
    let payload;

    try {
      payload = jwt.verify(token, process.env.JWT_SECRET);
    } catch (err) {
      if (err.name === 'TokenExpiredError') {
        return res_.unauthorized(res, 'Token sudah kadaluarsa');
      }
      return res_.unauthorized(res, 'Token tidak valid');
    }

    // Cek user masih aktif di DB
    const [rows] = await db.query(
      `SELECT id, email, nama, nip, jabatan, unit_kerja, role, status, avatar_path
       FROM users
       WHERE id = ? AND deleted_at IS NULL`,
      [payload.sub]
    );

    if (!rows.length) {
      return res_.unauthorized(res, 'User tidak ditemukan');
    }

    const user = rows[0];
    if (user.status !== 'aktif') {
      return res_.forbidden(res, 'Akun Anda dinonaktifkan');
    }

    req.user  = user;
    req.token = token;
    next();
  } catch (err) {
    next(err);
  }
};

/**
 * Guard role — gunakan setelah authenticate
 * Contoh: authorize('superadmin') atau authorize('superadmin', 'admin')
 */
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res_.unauthorized(res);
    }
    if (!roles.includes(req.user.role)) {
      return res_.forbidden(res, `Hanya ${roles.join(' / ')} yang bisa mengakses ini`);
    }
    next();
  };
};

module.exports = { authenticate, authorize };
