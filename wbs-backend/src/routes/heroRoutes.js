const router = require('express').Router();
const { body } = require('express-validator');

const ctrl = require('../controllers/heroController');
const { authenticate, authorize } = require('../middleware/auth');
const { validate }                = require('../middleware/validate');

// GET /api/hero  — publik (hanya aktif)
router.get('/', ctrl.getAll);

// GET /api/hero/all  — admin (termasuk nonaktif)
router.get('/all', authenticate, ctrl.getAllAdmin);

// POST /api/hero  — superadmin
router.post('/',
  authenticate, authorize('superadmin'),
  [
    body('judul').notEmpty().withMessage('Judul wajib diisi'),
    body('url').isURL().withMessage('URL tidak valid'),
    validate,
  ],
  ctrl.create
);

// PUT /api/hero/:id  — superadmin
router.put('/:id', authenticate, authorize('superadmin'), ctrl.update);

// DELETE /api/hero/:id  — superadmin
router.delete('/:id', authenticate, authorize('superadmin'), ctrl.remove);

module.exports = router;
