const router = require('express').Router();
const { body } = require('express-validator');

const ctrl = require('../controllers/authController');
const { authenticate } = require('../middleware/auth');
const { validate }     = require('../middleware/validate');

// POST /api/auth/login
router.post('/login',
  [
    body('email').isEmail().withMessage('Email tidak valid'),
    body('password').notEmpty().withMessage('Password wajib diisi'),
    validate,
  ],
  ctrl.login
);

// POST /api/auth/logout  (butuh token)
router.post('/logout', authenticate, ctrl.logout);

// GET /api/auth/me
router.get('/me', authenticate, ctrl.me);

// PUT /api/auth/change-password
router.put('/change-password',
  authenticate,
  [
    body('password_lama').notEmpty().withMessage('Password lama wajib diisi'),
    body('password_baru')
      .isLength({ min: 8 }).withMessage('Password baru minimal 8 karakter'),
    validate,
  ],
  ctrl.changePassword
);

// GET  /api/auth/sessions
router.get('/sessions', authenticate, ctrl.getSessions);

// DELETE /api/auth/sessions/:sessionId
router.delete('/sessions/:sessionId', authenticate, ctrl.revokeSession);

module.exports = router;
