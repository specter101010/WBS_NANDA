const router = require('express').Router();
const { body } = require('express-validator');

const ctrl = require('../controllers/kotaController');
const { authenticate, authorize } = require('../middleware/auth');
const { validate }                = require('../middleware/validate');

// GET /api/kota  — publik
router.get('/', ctrl.getAll);

// POST /api/kota  — superadmin
router.post('/',
  authenticate, authorize('superadmin'),
  [body('nama').notEmpty().withMessage('Nama kota wajib diisi'), validate],
  ctrl.create
);

// DELETE /api/kota/:id  — superadmin
router.delete('/:id', authenticate, authorize('superadmin'), ctrl.remove);

module.exports = router;
