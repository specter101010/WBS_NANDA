/**
 * Helper untuk format response API yang konsisten
 */

const ok = (res, data = null, message = 'Berhasil', statusCode = 200) => {
  return res.status(statusCode).json({
    success: true,
    message,
    data,
  });
};

const created = (res, data = null, message = 'Data berhasil dibuat') => {
  return res.status(201).json({
    success: true,
    message,
    data,
  });
};

const paginated = (res, data, pagination, message = 'Berhasil') => {
  return res.status(200).json({
    success: true,
    message,
    data,
    pagination,
  });
};

const error = (res, message = 'Terjadi kesalahan', statusCode = 500, errors = null) => {
  const body = { success: false, message };
  if (errors) body.errors = errors;
  return res.status(statusCode).json(body);
};

const notFound = (res, message = 'Data tidak ditemukan') => {
  return res.status(404).json({ success: false, message });
};

const forbidden = (res, message = 'Akses ditolak') => {
  return res.status(403).json({ success: false, message });
};

const unauthorized = (res, message = 'Autentikasi diperlukan') => {
  return res.status(401).json({ success: false, message });
};

const badRequest = (res, message = 'Permintaan tidak valid', errors = null) => {
  const body = { success: false, message };
  if (errors) body.errors = errors;
  return res.status(400).json(body);
};

module.exports = { ok, created, paginated, error, notFound, forbidden, unauthorized, badRequest };
