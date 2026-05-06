const db = require('../config/database');

/**
 * Generate nomor tiket format: WBS-YYYY-XXXX
 * Sama persis dengan stored procedure sp_generate_nomor_tiket di DB
 */
const generateNomorTiket = async () => {
  const tahun = new Date().getFullYear();
  const prefix = `WBS-${tahun}-`;

  const [rows] = await db.query(
    `SELECT COALESCE(MAX(CAST(SUBSTRING(nomor_tiket, 10) AS UNSIGNED)), 0) + 1 AS seq
     FROM pengaduan
     WHERE nomor_tiket LIKE ?`,
    [`${prefix}%`]
  );

  const seq = rows[0].seq || 1;
  return `${prefix}${String(seq).padStart(4, '0')}`;
};

module.exports = { generateNomorTiket };
