# WBS BKKBN Sumsel — Backend API

Backend REST API untuk sistem **Whistle Blowing System (WBS)** BKKBN Provinsi Sumatera Selatan.  
Dibangun dengan **Node.js + Express + MySQL**.

---

## Stack

| Teknologi | Versi |
|-----------|-------|
| Node.js   | ≥ 18  |
| Express   | 4.x   |
| MySQL     | 8.0 / MariaDB 10.5 (XAMPP/Laragon) |
| Auth      | JWT (jsonwebtoken) |
| Upload    | Multer |
| Validasi  | express-validator |

---

## Cara Menjalankan

### 1. Clone & install dependencies
```bash
cd wbs-backend
npm install
```

### 2. Setup environment
```bash
cp .env.example .env
# Edit .env sesuai konfigurasi lokal (DB, JWT secret, dll)
```

### 3. Import database
Jalankan file SQL `wbs_bkkbn.sql` di phpMyAdmin atau MySQL CLI:
```bash
mysql -u root -p < wbs_bkkbn.sql
```

### 4. Jalankan server
```bash
# Development (auto-reload)
npm run dev

# Production
npm start
```

Server berjalan di `http://localhost:3000`

---

## Struktur Project

```
src/
├── config/
│   └── database.js          # MySQL connection pool
├── controllers/
│   ├── authController.js    # Login, logout, ganti password, sesi
│   ├── pengaduanController.js # CRUD laporan + verifikasi
│   ├── dashboardController.js # Statistik & rekap
│   ├── userController.js    # Manajemen user (superadmin)
│   ├── kategoriController.js
│   ├── kotaController.js
│   ├── notifikasiController.js
│   ├── heroController.js
│   └── pengaturanController.js
├── middleware/
│   ├── auth.js              # JWT authenticate + authorize (role guard)
│   ├── errorHandler.js      # Global error handler & 404
│   ├── validate.js          # express-validator wrapper
│   ├── upload.js            # Multer config (KTP, bukti, avatar)
│   └── activityLogger.js   # Log aktivitas admin
├── routes/
│   ├── index.js             # Aggregator semua routes
│   ├── authRoutes.js
│   ├── pengaduanRoutes.js
│   ├── dashboardRoutes.js
│   ├── userRoutes.js
│   ├── kategoriRoutes.js
│   ├── kotaRoutes.js
│   ├── notifikasiRoutes.js
│   ├── heroRoutes.js
│   └── pengaturanRoutes.js
├── utils/
│   ├── response.js          # Helper format response standar
│   ├── pagination.js        # Helper pagination MySQL
│   └── tiket.js             # Generate nomor tiket WBS-YYYY-XXXX
└── app.js                   # Entry point
```

---

## Endpoint API

### Auth
| Method | Endpoint | Akses | Keterangan |
|--------|----------|-------|------------|
| POST | `/api/auth/login` | Publik | Login, dapat JWT token |
| POST | `/api/auth/logout` | Admin | Logout, hapus sesi |
| GET  | `/api/auth/me` | Admin | Info user yang login |
| PUT  | `/api/auth/change-password` | Admin | Ganti password |
| GET  | `/api/auth/sessions` | Admin | List sesi aktif |
| DELETE | `/api/auth/sessions/:id` | Admin | Cabut sesi |

### Pengaduan
| Method | Endpoint | Akses | Keterangan |
|--------|----------|-------|------------|
| POST | `/api/pengaduan` | Publik | Kirim laporan baru (multipart/form-data) |
| GET  | `/api/pengaduan/cek/:nomor_tiket` | Publik | Cek status laporan |
| GET  | `/api/pengaduan` | Admin | List semua laporan (filter + pagination) |
| GET  | `/api/pengaduan/:id` | Admin | Detail laporan |
| PATCH | `/api/pengaduan/:id/status` | Admin | Update status/prioritas/assign |
| PATCH | `/api/pengaduan/:id/checklist` | Admin | Update checklist verifikasi |
| DELETE | `/api/pengaduan/:id` | Superadmin | Soft delete laporan |

### Dashboard
| Method | Endpoint | Akses | Keterangan |
|--------|----------|-------|------------|
| GET | `/api/dashboard/stats` | Admin | Statistik ringkas |
| GET | `/api/dashboard/rekap-bulanan` | Admin | Rekap per bulan (12 bln terakhir) |
| GET | `/api/dashboard/rekap-kategori` | Admin | Rekap per kategori |
| GET | `/api/dashboard/rekap-kota` | Admin | Rekap per kota |
| GET | `/api/dashboard/pengaduan-terbaru` | Admin | 10 laporan terbaru |
| GET | `/api/dashboard/activity-log` | Superadmin | Log aktivitas admin |

### Users
| Method | Endpoint | Akses |
|--------|----------|-------|
| GET | `/api/users` | Superadmin |
| POST | `/api/users` | Superadmin |
| GET | `/api/users/:id` | Admin |
| PUT | `/api/users/:id` | Admin (diri sendiri) / Superadmin |
| PUT | `/api/users/:id/avatar` | Admin (diri sendiri) / Superadmin |
| PUT | `/api/users/:id/reset-password` | Superadmin |
| DELETE | `/api/users/:id` | Superadmin |
| GET/PUT | `/api/users/:id/notif-preferences` | Admin |

### Lainnya
| Method | Endpoint | Akses |
|--------|----------|-------|
| GET | `/api/kategori` | Publik |
| POST/PUT/DELETE | `/api/kategori` | Superadmin |
| GET | `/api/kota` | Publik |
| POST/DELETE | `/api/kota` | Superadmin |
| GET | `/api/notifikasi` | Admin |
| PUT | `/api/notifikasi/baca-semua` | Admin |
| GET | `/api/hero` | Publik |
| GET/POST/PUT/DELETE | `/api/hero` | Superadmin |
| GET | `/api/pengaturan/publik` | Publik |
| GET | `/api/pengaturan` | Admin |
| PUT | `/api/pengaturan` | Superadmin |

---

## Format Request Login

```json
POST /api/auth/login
{
  "email": "superadmin@bkkbn.go.id",
  "password": "superadmin123"
}
```

Response:
```json
{
  "success": true,
  "message": "Login berhasil",
  "data": {
    "token": "eyJhbGci...",
    "user": { "id": "...", "nama": "...", "role": "superadmin" }
  }
}
```

Gunakan token di header selanjutnya:
```
Authorization: Bearer eyJhbGci...
```

---

## Upload Laporan

```
POST /api/pengaduan
Content-Type: multipart/form-data

Fields wajib:
  kategori_id, judul, tipe_pelaporan,
  email, nama_lengkap, alamat_pelapor, no_hp,
  nama_terlapor, lokasi_kejadian, tanggal_kejadian, uraian_kejadian

Files (optional):
  ktp     → 1 file (JPG/PNG/PDF, maks 10MB)
  bukti[] → max 5 file (JPG/PNG/PDF, maks 10MB/file)
```

---

## Default Credentials (GANTI DI PRODUCTION!)

| Role | Email | Password |
|------|-------|----------|
| Superadmin | superadmin@bkkbn.go.id | superadmin123 |
| Admin | admin@bkkbn.go.id | superadmin123 |

> ⚠️ Hash password di seed data adalah placeholder. Generate ulang dengan:
> ```bash
> node -e "require('bcryptjs').hash('passwordbaru', 12).then(console.log)"
> ```
