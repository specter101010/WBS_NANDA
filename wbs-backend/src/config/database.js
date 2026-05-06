const mysql = require('mysql2/promise');
require('dotenv').config();

const pool = mysql.createPool({
  host:               process.env.DB_HOST     || 'localhost',
  port:               parseInt(process.env.DB_PORT) || 3306,
  user:               process.env.DB_USER     || 'root',
  password:           process.env.DB_PASS     || '',
  database:           process.env.DB_NAME     || 'wbs_bkkbn',
  waitForConnections: true,
  connectionLimit:    10,
  queueLimit:         0,
  charset:            'utf8mb4',
  timezone:           '+07:00',
});

pool.getConnection()
  .then(conn => {
    console.log(`✅  Database terhubung  →  ${process.env.DB_NAME}`);
    conn.release();
  })
  .catch(err => {
    console.error('❌  Gagal koneksi database:', err.message);
    process.exit(1);
  });

module.exports = pool;
