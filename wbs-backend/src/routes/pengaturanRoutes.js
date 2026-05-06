const router = require('express').Router();

const ctrl = require('../controllers/pengaturanController');
const { authenticate, authorize } = require('../middleware/auth');

// GET /api/pengaturan/publik  — tanpa auth
router.get('/publik', ctrl.getPublik);

// GET /api/pengaturan  — admin
router.get('/', authenticate, ctrl.getAll);

// PUT /api/pengaturan  — superadmin
router.put('/', authenticate, authorize('superadmin'), ctrl.updateMany);

module.exports = router;
