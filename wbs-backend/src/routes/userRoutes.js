const router = require('express').Router();
const { body } = require('express-validator');

const ctrl = require('../controllers/userController');
const { authenticate, authorize } = require('../middleware/auth');
const { validate }                = require('../middleware/validate');
const { uploadAvatar }            = require('../middleware/upload');

// Semua route user butuh login
router.use(authenticate);

// GET /api/users  (superadmin)
router.get('/', authorize('superadmin'), ctrl.getAll);

// POST /api/users  (superadmin)
router.post('/',
  authorize('superadmin'),
  [
    body('email').isEmail().withMessage('Email tidak valid'),
    body('password').isLength({ min: 8 }).withMessage('Password minimal 8 karakter'),
    body('nama').notEmpty().withMessage('Nama wajib diisi'),
    body('role').optional().isIn(['superadmin', 'admin']).withMessage('Role tidak valid'),
    validate,
  ],
  ctrl.createUser
);

// GET /api/users/:id
router.get('/:id', ctrl.getOne);

// PUT /api/users/:id
router.put('/:id',
  [
    body('role').optional().isIn(['superadmin', 'admin']).withMessage('Role tidak valid'),
    body('status').optional().isIn(['aktif', 'nonaktif']).withMessage('Status tidak valid'),
    validate,
  ],
  ctrl.updateUser
);

// PUT /api/users/:id/avatar
router.put('/:id/avatar', uploadAvatar, ctrl.updateAvatar);

// PUT /api/users/:id/reset-password  (superadmin)
router.put('/:id/reset-password',
  authorize('superadmin'),
  [
    body('password_baru').isLength({ min: 8 }).withMessage('Password minimal 8 karakter'),
    validate,
  ],
  ctrl.resetPassword
);

// DELETE /api/users/:id  (superadmin)
router.delete('/:id', authorize('superadmin'), ctrl.deleteUser);

// GET /api/users/:id/notif-preferences
router.get('/:id/notif-preferences', ctrl.getNotifPrefs);

// PUT /api/users/:id/notif-preferences
router.put('/:id/notif-preferences', ctrl.updateNotifPrefs);

module.exports = router;
