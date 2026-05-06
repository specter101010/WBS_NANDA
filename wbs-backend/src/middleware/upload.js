const multer  = require('multer');
const path    = require('path');
const fs      = require('fs');
const { v4: uuidv4 } = require('uuid');

const UPLOAD_DIR   = process.env.UPLOAD_DIR || 'uploads';
const MAX_FILE_MB  = parseInt(process.env.MAX_FILE_MB) || 10;
const MAX_BUKTI    = parseInt(process.env.MAX_BUKTI_FILE) || 5;

// Pastikan folder ada
const ensureDir = (dir) => {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
};

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    let subdir = 'misc';
    if (file.fieldname === 'ktp')   subdir = 'ktp';
    if (file.fieldname === 'bukti') subdir = 'bukti';
    if (file.fieldname === 'avatar') subdir = 'avatar';

    const dest = path.join(UPLOAD_DIR, subdir);
    ensureDir(dest);
    cb(null, dest);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, `${uuidv4()}${ext}`);
  },
});

const fileFilter = (req, file, cb) => {
  const allowedMimes = [
    'image/jpeg', 'image/jpg', 'image/png', 'image/webp',
    'application/pdf',
  ];
  if (allowedMimes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Tipe file tidak diizinkan. Gunakan JPG, PNG, WEBP, atau PDF'), false);
  }
};

const limits = { fileSize: MAX_FILE_MB * 1024 * 1024 };

// Upload form pengaduan (KTP 1 file + bukti max 5 file)
const uploadPengaduan = multer({ storage, fileFilter, limits }).fields([
  { name: 'ktp',   maxCount: 1 },
  { name: 'bukti', maxCount: MAX_BUKTI },
]);

// Upload avatar user (1 file)
const uploadAvatar = multer({ storage, fileFilter, limits }).single('avatar');

module.exports = { uploadPengaduan, uploadAvatar };
