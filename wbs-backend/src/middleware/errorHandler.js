/**
 * Global error handler — pasang paling akhir di app.js
 */
const errorHandler = (err, req, res, next) => {
  console.error('🔴 Error:', err);

  // MySQL duplicate entry
  if (err.code === 'ER_DUP_ENTRY') {
    return res.status(409).json({
      success: false,
      message: 'Data sudah ada (duplikat)',
    });
  }

  // MySQL FK constraint
  if (err.code === 'ER_ROW_IS_REFERENCED_2') {
    return res.status(409).json({
      success: false,
      message: 'Data tidak bisa dihapus karena masih digunakan',
    });
  }

  // Multer file size exceeded
  if (err.code === 'LIMIT_FILE_SIZE') {
    return res.status(400).json({
      success: false,
      message: `Ukuran file melebihi batas maksimum (${process.env.MAX_FILE_MB || 10} MB)`,
    });
  }

  // Multer unexpected field
  if (err.code === 'LIMIT_UNEXPECTED_FILE') {
    return res.status(400).json({
      success: false,
      message: 'Field file tidak diizinkan',
    });
  }

  const statusCode = err.statusCode || err.status || 500;
  const message    = err.message    || 'Terjadi kesalahan pada server';

  return res.status(statusCode).json({
    success: false,
    message,
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
};

/**
 * 404 handler — pasang sebelum errorHandler
 */
const notFoundHandler = (req, res) => {
  return res.status(404).json({
    success: false,
    message: `Route ${req.method} ${req.originalUrl} tidak ditemukan`,
  });
};

module.exports = { errorHandler, notFoundHandler };
