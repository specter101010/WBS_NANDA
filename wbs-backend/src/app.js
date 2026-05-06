require('dotenv').config();

const express     = require('express');
const helmet      = require('helmet');
const cors        = require('cors');
const morgan      = require('morgan');
const rateLimit   = require('express-rate-limit');
const path        = require('path');

const routes                        = require('./routes');
const { errorHandler, notFoundHandler } = require('./middleware/errorHandler');

// Inisialisasi DB (koneksi dicek saat import)
require('./config/database');

const app  = express();
const PORT = process.env.PORT || 3000;

/* ─── Security ─── */
app.use(helmet());
app.set('trust proxy', 1);

/* ─── CORS ─── */
const allowedOrigins = [
  process.env.FRONTEND_URL || 'http://localhost:5173',
  'http://localhost:3000',
  'http://127.0.0.1:5173', // tambahin ini
];
app.use(cors({
  origin: (origin, cb) => {
    // Izinkan request tanpa origin (Postman, curl, dll)
    if (!origin || allowedOrigins.includes(origin)) return cb(null, true);
    cb(new Error(`CORS: origin ${origin} tidak diizinkan`));
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

/* ─── Rate Limiting ─── */
app.use('/api/auth/login', rateLimit({
  windowMs: 15 * 60 * 1000, // 15 menit
  max: 10,
  message: { success: false, message: 'Terlalu banyak percobaan login. Coba lagi dalam 15 menit.' },
  standardHeaders: true,
  legacyHeaders: false,
}));

app.use('/api/pengaduan', rateLimit({
  windowMs: 60 * 60 * 1000, // 1 jam
  max: 30,
  skip: (req) => req.method !== 'POST', // Hanya batasi POST (kirim laporan)
  message: { success: false, message: 'Terlalu banyak laporan dikirim. Coba lagi dalam 1 jam.' },
}));

/* ─── Body Parser ─── */
app.use(express.json({ limit: '5mb' }));
app.use(express.urlencoded({ extended: true, limit: '5mb' }));

/* ─── Logger ─── */
if (process.env.NODE_ENV !== 'test') {
  app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));
}

/* ─── Static files (uploads) ─── */
app.use('/uploads', express.static(path.join(__dirname, '..', process.env.UPLOAD_DIR || 'uploads')));

/* ─── Health check ─── */
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    app: process.env.APP_NAMA || 'WBS BKKBN Sumsel',
    env: process.env.NODE_ENV,
    time: new Date().toISOString(),
  });
});

/* ─── API Routes ─── */
app.use('/api', routes);

/* ─── 404 & Error Handler ─── */
app.use(notFoundHandler);
app.use(errorHandler);

/* ─── Start Server ─── */
app.listen(PORT, () => {
  console.log(`\n🚀  Server berjalan di http://localhost:${PORT}`);
  console.log(`📋  Health check : http://localhost:${PORT}/health`);
  console.log(`🌿  Environment  : ${process.env.NODE_ENV || 'development'}\n`);
});

module.exports = app;
