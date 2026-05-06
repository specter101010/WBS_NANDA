const router = require('express').Router();
const { body, param } = require('express-validator');

const ctrl = require('../controllers/pengaduanController');
const { authenticate, authorize } = require('../middleware/auth');
const { validate }                = require('../middleware/validate');
const { uploadPengaduan }         = require('../middleware/upload');

/* ── PUBLIK ───────────────────────────────────── */

// POST /api/pengaduan  — kirim laporan baru
router.post('/',
  uploadPengaduan,
  [
    body('kategori_id').notEmpty().withMessage('Kategori wajib dipilih'),
    body('judul').notEmpty().withMessage('Judul wajib diisi'),
    body('email').isEmail().withMessage('Email pelapor tidak valid'),
    body('nama_lengkap').notEmpty().withMessage('Nama lengkap wajib diisi'),
    body('alamat_pelapor').notEmpty().withMessage('Alamat wajib diisi'),
    body('no_hp').notEmpty().withMessage('No HP wajib diisi'),
    body('nama_terlapor').notEmpty().withMessage('Nama terlapor wajib diisi'),
    body('lokasi_kejadian').notEmpty().withMessage('Lokasi kejadian wajib diisi'),
    body('tanggal_kejadian').isDate().withMessage('Tanggal kejadian tidak valid'),
    body('uraian_kejadian').isLength({ min: 50 }).withMessage('Uraian minimal 50 karakter'),
    validate,
  ],
  ctrl.createPengaduan
);

// GET /api/pengaduan/cek/:nomor_tiket  — cek status publik
router.get('/cek/:nomor_tiket',
  [
    param('nomor_tiket')
      .matches(/^WBS-\d{4}-\d{4}$/)
      .withMessage('Format nomor tiket tidak valid (WBS-YYYY-XXXX)'),
    validate,
  ],
  ctrl.cekStatus
);

/* ── ADMIN (butuh auth) ───────────────────────── */

// GET /api/pengaduan  — list semua (dengan filter & pagination)
router.get('/', authenticate, ctrl.getAll);

// GET /api/pengaduan/:id  — detail satu laporan
router.get('/:id', authenticate, ctrl.getOne);

// PATCH /api/pengaduan/:id/status  — update status, prioritas, assign
router.patch('/:id/status',
  authenticate,
  [
    body('status')
      .optional()
      .isIn(['Baru', 'Diverifikasi', 'Dalam Pemeriksaan', 'Selesai', 'Ditolak'])
      .withMessage('Status tidak valid'),
    body('prioritas')
      .optional()
      .isIn(['Tinggi', 'Sedang', 'Rendah'])
      .withMessage('Prioritas tidak valid'),
    validate,
  ],
  ctrl.updateStatus
);

// PATCH /api/pengaduan/:id/checklist  — update checklist verifikasi
router.patch('/:id/checklist',
  authenticate,
  ctrl.updateChecklist
);

// DELETE /api/pengaduan/:id  — soft delete (superadmin only)
router.delete('/:id',
  authenticate,
  authorize('superadmin'),
  ctrl.deletePengaduan
);

module.exports = router;
