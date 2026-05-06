const router = require('express').Router();
const ctrl = require('../controllers/notifikasiController');
const { authenticate } = require('../middleware/auth');

router.use(authenticate);

// GET /api/notifikasi
router.get('/', ctrl.getAll);

// PUT /api/notifikasi/baca-semua
router.put('/baca-semua', ctrl.markAllRead);

// PUT /api/notifikasi/:id/baca
router.put('/:id/baca', ctrl.markRead);

// DELETE /api/notifikasi/:id
router.delete('/:id', ctrl.remove);

module.exports = router;
