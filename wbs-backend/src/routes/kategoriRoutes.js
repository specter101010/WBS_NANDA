const router = require('express').Router();
const { body } = require('express-validator');

const ctrl = require('../controllers/kategoriController');
const { authenticate, authorize } = require('../middleware/auth');
const { validate }                = require('../middleware/validate');

// GET /api/kategori  — publik
router.get('/', ctrl.getAll);

// GET /api/kategori/:id  — publik
router.get('/:id', ctrl.getOne);

// POST /api/kategori  — superadmin
router.post('/',
  authenticate, authorize('superadmin'),
  [
    body('nama').notEmpty().withMessage('Nama kategori wajib diisi'),
    validate,
  ],
  ctrl.create
);

// PUT /api/kategori/:id  — superadmin
router.put('/:id',
  authenticate, authorize('superadmin'),
  ctrl.update
);

// DELETE /api/kategori/:id  — superadmin
router.delete('/:id',
  authenticate, authorize('superadmin'),
  ctrl.remove
);

module.exports = router;
