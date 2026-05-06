const { validationResult } = require('express-validator');
const res_ = require('../utils/response');

/**
 * Jalankan setelah chain express-validator
 * Otomatis return 400 + daftar error jika ada
 */
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const formatted = errors.array().map(e => ({
      field:   e.path || e.param,
      message: e.msg,
    }));
    return res_.badRequest(res, 'Validasi gagal', formatted);
  }
  next();
};

module.exports = { validate };
