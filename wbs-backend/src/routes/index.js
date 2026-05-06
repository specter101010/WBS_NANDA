const router = require('express').Router();

router.use('/auth',        require('./authRoutes'));
router.use('/pengaduan',   require('./pengaduanRoutes'));
router.use('/dashboard',   require('./dashboardRoutes'));
router.use('/users',       require('./userRoutes'));
router.use('/kategori',    require('./kategoriRoutes'));
router.use('/kota',        require('./kotaRoutes'));
router.use('/notifikasi',  require('./notifikasiRoutes'));
router.use('/hero',        require('./heroRoutes'));
router.use('/pengaturan',  require('./pengaturanRoutes'));

module.exports = router;
