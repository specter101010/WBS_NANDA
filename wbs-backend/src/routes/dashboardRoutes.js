const router = require('express').Router();
const ctrl = require('../controllers/dashboardController');
const { authenticate, authorize } = require('../middleware/auth');

router.use(authenticate);

// GET /api/dashboard/stats
router.get('/stats', ctrl.getStats);

// GET /api/dashboard/rekap-bulanan
router.get('/rekap-bulanan', ctrl.getRekapBulanan);

// GET /api/dashboard/rekap-kategori
router.get('/rekap-kategori', ctrl.getRekapKategori);

// GET /api/dashboard/rekap-kota
router.get('/rekap-kota', ctrl.getRekapKota);

// GET /api/dashboard/pengaduan-terbaru
router.get('/pengaduan-terbaru', ctrl.getPengaduanTerbaru);

// GET /api/dashboard/activity-log  (superadmin only)
router.get('/activity-log', authorize('superadmin'), ctrl.getActivityLog);

module.exports = router;
