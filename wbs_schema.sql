-- ============================================================================
-- WBS BKKBN PROVINSI SUMATERA SELATAN
-- Database Schema — MySQL 8.0+ / MariaDB 10.5+
-- Compatible with XAMPP / Laragon / phpMyAdmin
-- Generated: 2026-04-12
-- ============================================================================

-- Buat database
CREATE DATABASE IF NOT EXISTS `wbs_bkkbn`
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

USE `wbs_bkkbn`;

-- ============================================================================
-- 1. TABLE: users
-- Admin & Super Admin yang mengakses dashboard
-- ============================================================================

CREATE TABLE `users` (
    `id`              CHAR(36) NOT NULL DEFAULT (UUID()),
    `email`           VARCHAR(255) NOT NULL,
    `password_hash`   VARCHAR(255) NOT NULL,
    `nama`            VARCHAR(255) NOT NULL,
    `nip`             VARCHAR(18) DEFAULT NULL,
    `jabatan`         VARCHAR(255) DEFAULT NULL,
    `unit_kerja`      VARCHAR(255) DEFAULT NULL,
    `role`            ENUM('superadmin', 'admin') NOT NULL DEFAULT 'admin',
    `avatar_path`     VARCHAR(500) DEFAULT NULL,
    `email_alt`       VARCHAR(255) DEFAULT NULL,
    `no_hp`           VARCHAR(20) DEFAULT NULL,
    `alamat`          TEXT DEFAULT NULL,
    `status`          ENUM('aktif', 'nonaktif') NOT NULL DEFAULT 'aktif',
    `two_fa_enabled`  TINYINT(1) NOT NULL DEFAULT 0,
    `two_fa_secret`   VARCHAR(255) DEFAULT NULL,
    `api_key`         VARCHAR(255) DEFAULT NULL,
    `last_login`      DATETIME DEFAULT NULL,
    `deleted_at`      DATETIME DEFAULT NULL,
    `created_at`      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at`      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    PRIMARY KEY (`id`),
    UNIQUE KEY `uk_users_email` (`email`),
    UNIQUE KEY `uk_users_api_key` (`api_key`),
    INDEX `idx_users_role` (`role`),
    INDEX `idx_users_status` (`status`),
    INDEX `idx_users_deleted` (`deleted_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
COMMENT='Admin dan Super Admin yang login ke dashboard WBS';

-- ============================================================================
-- 2. TABLE: kategori_pengaduan
-- Master data kategori/jenis pelanggaran
-- ============================================================================

CREATE TABLE `kategori_pengaduan` (
    `id`          CHAR(36) NOT NULL DEFAULT (UUID()),
    `nama`        VARCHAR(255) NOT NULL,
    `ikon`        VARCHAR(50) DEFAULT NULL COMMENT 'Nama icon (Gift, Scale, dll)',
    `warna`       VARCHAR(7) DEFAULT '#4f46e5' COMMENT 'Hex color',
    `aktif`       TINYINT(1) NOT NULL DEFAULT 1,
    `deleted_at`  DATETIME DEFAULT NULL,
    `created_at`  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at`  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    PRIMARY KEY (`id`),
    UNIQUE KEY `uk_kategori_nama` (`nama`),
    INDEX `idx_kategori_aktif` (`aktif`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
COMMENT='Master kategori jenis pelanggaran';

-- ============================================================================
-- 3. TABLE: kota_kabupaten
-- Master data kota/kabupaten di Sumatera Selatan
-- ============================================================================

CREATE TABLE `kota_kabupaten` (
    `id`          CHAR(36) NOT NULL DEFAULT (UUID()),
    `nama`        VARCHAR(255) NOT NULL,
    `aktif`       TINYINT(1) NOT NULL DEFAULT 1,
    `created_at`  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,

    PRIMARY KEY (`id`),
    UNIQUE KEY `uk_kota_nama` (`nama`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
COMMENT='Master kota/kabupaten Provinsi Sumatera Selatan';

-- ============================================================================
-- 4. TABLE: pengaduan
-- Data utama setiap laporan pengaduan
-- ============================================================================

CREATE TABLE `pengaduan` (
    `id`                CHAR(36) NOT NULL DEFAULT (UUID()),
    `nomor_tiket`       VARCHAR(20) NOT NULL COMMENT 'Format: WBS-YYYY-XXXX',
    `kategori_id`       CHAR(36) NOT NULL,
    `tipe_pelaporan`    ENUM('baru', 'lama') NOT NULL DEFAULT 'baru',
    `nomor_tiket_lama`  VARCHAR(20) DEFAULT NULL COMMENT 'Jika tipe = lama',
    `judul`             VARCHAR(500) NOT NULL,
    `status`            ENUM('Baru', 'Diverifikasi', 'Dalam Pemeriksaan', 'Selesai', 'Ditolak') NOT NULL DEFAULT 'Baru',
    `status_verif`      ENUM('unverified', 'pending', 'verified', 'rejected') NOT NULL DEFAULT 'unverified',
    `prioritas`         ENUM('Tinggi', 'Sedang', 'Rendah') NOT NULL DEFAULT 'Sedang',
    `assigned_to`       CHAR(36) DEFAULT NULL,
    `deleted_at`        DATETIME DEFAULT NULL,
    `created_at`        DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at`        DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    PRIMARY KEY (`id`),
    UNIQUE KEY `uk_pengaduan_tiket` (`nomor_tiket`),
    INDEX `idx_pengaduan_status` (`status`),
    INDEX `idx_pengaduan_status_verif` (`status_verif`),
    INDEX `idx_pengaduan_kategori` (`kategori_id`),
    INDEX `idx_pengaduan_prioritas` (`prioritas`),
    INDEX `idx_pengaduan_assigned` (`assigned_to`),
    INDEX `idx_pengaduan_created` (`created_at`),
    INDEX `idx_pengaduan_deleted` (`deleted_at`),

    CONSTRAINT `fk_pengaduan_kategori`
        FOREIGN KEY (`kategori_id`) REFERENCES `kategori_pengaduan`(`id`)
        ON UPDATE CASCADE ON DELETE RESTRICT,

    CONSTRAINT `fk_pengaduan_assigned`
        FOREIGN KEY (`assigned_to`) REFERENCES `users`(`id`)
        ON UPDATE CASCADE ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
COMMENT='Data utama setiap laporan pengaduan WBS';

-- ============================================================================
-- 5. TABLE: pelapor
-- Data diri pelapor (RAHASIA)
-- ============================================================================

CREATE TABLE `pelapor` (
    `id`                      CHAR(36) NOT NULL DEFAULT (UUID()),
    `pengaduan_id`            CHAR(36) NOT NULL,
    `email`                   VARCHAR(255) NOT NULL,
    `nama_lengkap`            VARCHAR(255) NOT NULL,
    `alamat`                  TEXT NOT NULL,
    `no_hp`                   VARCHAR(20) NOT NULL,
    `disclaimer_accepted_at`  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `created_at`              DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,

    PRIMARY KEY (`id`),
    UNIQUE KEY `uk_pelapor_pengaduan` (`pengaduan_id`),

    CONSTRAINT `fk_pelapor_pengaduan`
        FOREIGN KEY (`pengaduan_id`) REFERENCES `pengaduan`(`id`)
        ON UPDATE CASCADE ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
COMMENT='Data diri pelapor — RAHASIA';

-- ============================================================================
-- 6. TABLE: detail_laporan
-- Detail kejadian yang dilaporkan
-- ============================================================================

CREATE TABLE `detail_laporan` (
    `id`                  CHAR(36) NOT NULL DEFAULT (UUID()),
    `pengaduan_id`        CHAR(36) NOT NULL,
    `nama_terlapor`       VARCHAR(255) NOT NULL,
    `jabatan_terlapor`    VARCHAR(255) DEFAULT NULL,
    `lokasi_kejadian`     VARCHAR(500) NOT NULL,
    `kota_kabupaten_id`   CHAR(36) DEFAULT NULL,
    `kota_kabupaten_text` VARCHAR(255) DEFAULT NULL COMMENT 'Fallback jika kota tidak di master',
    `tanggal_kejadian`    DATE NOT NULL,
    `uraian_kejadian`     TEXT NOT NULL,
    `created_at`          DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at`          DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    PRIMARY KEY (`id`),
    UNIQUE KEY `uk_detail_pengaduan` (`pengaduan_id`),
    INDEX `idx_detail_kota` (`kota_kabupaten_id`),

    CONSTRAINT `fk_detail_pengaduan`
        FOREIGN KEY (`pengaduan_id`) REFERENCES `pengaduan`(`id`)
        ON UPDATE CASCADE ON DELETE CASCADE,

    CONSTRAINT `fk_detail_kota`
        FOREIGN KEY (`kota_kabupaten_id`) REFERENCES `kota_kabupaten`(`id`)
        ON UPDATE CASCADE ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
COMMENT='Detail kejadian: terlapor, lokasi, uraian';

-- ============================================================================
-- 7. TABLE: checklist_verifikasi
-- Hasil verifikasi & pemeriksaan per laporan
-- ============================================================================

CREATE TABLE `checklist_verifikasi` (
    `id`                    CHAR(36) NOT NULL DEFAULT (UUID()),
    `pengaduan_id`          CHAR(36) NOT NULL,
    `kelengkapan_data`      TINYINT(1) NOT NULL DEFAULT 0,
    `keabsahan_identitas`   TINYINT(1) NOT NULL DEFAULT 0,
    `relevansi_kategori`    TINYINT(1) NOT NULL DEFAULT 0,
    `bukti_cukup`           TINYINT(1) NOT NULL DEFAULT 0,
    `bukan_duplikat`        TINYINT(1) NOT NULL DEFAULT 0,
    `catatan_verifikator`   TEXT DEFAULT NULL,
    `hasil_pemeriksaan`     TEXT DEFAULT NULL,
    `diverifikasi_oleh`     CHAR(36) DEFAULT NULL,
    `diverifikasi_pada`     DATETIME DEFAULT NULL,
    `created_at`            DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at`            DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    PRIMARY KEY (`id`),
    UNIQUE KEY `uk_checklist_pengaduan` (`pengaduan_id`),

    CONSTRAINT `fk_checklist_pengaduan`
        FOREIGN KEY (`pengaduan_id`) REFERENCES `pengaduan`(`id`)
        ON UPDATE CASCADE ON DELETE CASCADE,

    CONSTRAINT `fk_checklist_verifikator`
        FOREIGN KEY (`diverifikasi_oleh`) REFERENCES `users`(`id`)
        ON UPDATE CASCADE ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
COMMENT='Checklist & catatan hasil verifikasi per laporan';

-- ============================================================================
-- 8. TABLE: files
-- Semua file yang diunggah (KTP, bukti, avatar)
-- ============================================================================

CREATE TABLE `files` (
    `id`            CHAR(36) NOT NULL DEFAULT (UUID()),
    `pengaduan_id`  CHAR(36) DEFAULT NULL,
    `user_id`       CHAR(36) DEFAULT NULL,
    `jenis`         ENUM('ktp', 'bukti', 'avatar') NOT NULL,
    `nama_file`     VARCHAR(500) NOT NULL,
    `path`          VARCHAR(1000) NOT NULL,
    `ukuran`        BIGINT DEFAULT NULL COMMENT 'Ukuran file dalam bytes',
    `mime_type`     VARCHAR(100) DEFAULT NULL,
    `created_at`    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,

    PRIMARY KEY (`id`),
    INDEX `idx_files_pengaduan` (`pengaduan_id`),
    INDEX `idx_files_user` (`user_id`),
    INDEX `idx_files_jenis` (`jenis`),

    CONSTRAINT `fk_files_pengaduan`
        FOREIGN KEY (`pengaduan_id`) REFERENCES `pengaduan`(`id`)
        ON UPDATE CASCADE ON DELETE CASCADE,

    CONSTRAINT `fk_files_user`
        FOREIGN KEY (`user_id`) REFERENCES `users`(`id`)
        ON UPDATE CASCADE ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
COMMENT='File upload: KTP pelapor, bukti kejadian, avatar user';

-- ============================================================================
-- 9. TABLE: tracking_status
-- Riwayat/timeline perubahan status pengaduan
-- ============================================================================

CREATE TABLE `tracking_status` (
    `id`            CHAR(36) NOT NULL DEFAULT (UUID()),
    `pengaduan_id`  CHAR(36) NOT NULL,
    `status_lama`   ENUM('Baru', 'Diverifikasi', 'Dalam Pemeriksaan', 'Selesai', 'Ditolak') DEFAULT NULL,
    `status_baru`   ENUM('Baru', 'Diverifikasi', 'Dalam Pemeriksaan', 'Selesai', 'Ditolak') NOT NULL,
    `aksi`          TEXT NOT NULL COMMENT 'Deskripsi tindakan',
    `assigned_to`   CHAR(36) DEFAULT NULL COMMENT 'Siapa yg ditugaskan saat ini',
    `diubah_oleh`   CHAR(36) DEFAULT NULL,
    `created_at`    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,

    PRIMARY KEY (`id`),
    INDEX `idx_tracking_pengaduan` (`pengaduan_id`),
    INDEX `idx_tracking_created` (`created_at`),

    CONSTRAINT `fk_tracking_pengaduan`
        FOREIGN KEY (`pengaduan_id`) REFERENCES `pengaduan`(`id`)
        ON UPDATE CASCADE ON DELETE CASCADE,

    CONSTRAINT `fk_tracking_assigned`
        FOREIGN KEY (`assigned_to`) REFERENCES `users`(`id`)
        ON UPDATE CASCADE ON DELETE SET NULL,

    CONSTRAINT `fk_tracking_diubah`
        FOREIGN KEY (`diubah_oleh`) REFERENCES `users`(`id`)
        ON UPDATE CASCADE ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
COMMENT='Log perubahan status & timeline penanganan';

-- ============================================================================
-- 10. TABLE: hero_images
-- Gambar carousel di halaman beranda publik
-- ============================================================================

CREATE TABLE `hero_images` (
    `id`          CHAR(36) NOT NULL DEFAULT (UUID()),
    `judul`       VARCHAR(255) NOT NULL,
    `url`         VARCHAR(1000) NOT NULL,
    `aktif`       TINYINT(1) NOT NULL DEFAULT 1,
    `urutan`      INT NOT NULL DEFAULT 0,
    `deleted_at`  DATETIME DEFAULT NULL,
    `created_at`  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at`  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    PRIMARY KEY (`id`),
    INDEX `idx_hero_aktif` (`aktif`, `urutan`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
COMMENT='Gambar carousel/banner di halaman publik';

-- ============================================================================
-- 11. TABLE: notifikasi
-- Notifikasi dalam dashboard untuk admin
-- ============================================================================

CREATE TABLE `notifikasi` (
    `id`            CHAR(36) NOT NULL DEFAULT (UUID()),
    `user_id`       CHAR(36) NOT NULL,
    `pengaduan_id`  CHAR(36) DEFAULT NULL,
    `pesan`         TEXT NOT NULL,
    `dibaca`        TINYINT(1) NOT NULL DEFAULT 0,
    `created_at`    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,

    PRIMARY KEY (`id`),
    INDEX `idx_notif_user` (`user_id`, `dibaca`),
    INDEX `idx_notif_created` (`created_at`),

    CONSTRAINT `fk_notif_user`
        FOREIGN KEY (`user_id`) REFERENCES `users`(`id`)
        ON UPDATE CASCADE ON DELETE CASCADE,

    CONSTRAINT `fk_notif_pengaduan`
        FOREIGN KEY (`pengaduan_id`) REFERENCES `pengaduan`(`id`)
        ON UPDATE CASCADE ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
COMMENT='Notifikasi dashboard untuk admin';

-- ============================================================================
-- 12. TABLE: user_notif_preferences
-- Preferensi notifikasi per user
-- ============================================================================

CREATE TABLE `user_notif_preferences` (
    `id`              CHAR(36) NOT NULL DEFAULT (UUID()),
    `user_id`         CHAR(36) NOT NULL,
    `laporan_baru`    TINYINT(1) NOT NULL DEFAULT 1,
    `status_update`   TINYINT(1) NOT NULL DEFAULT 1,
    `verifikasi`      TINYINT(1) NOT NULL DEFAULT 1,
    `laporan_selesai` TINYINT(1) NOT NULL DEFAULT 0,
    `pengguna_baru`   TINYINT(1) NOT NULL DEFAULT 1,
    `email_digest`    TINYINT(1) NOT NULL DEFAULT 0,
    `updated_at`      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    PRIMARY KEY (`id`),
    UNIQUE KEY `uk_notif_prefs_user` (`user_id`),

    CONSTRAINT `fk_notif_prefs_user`
        FOREIGN KEY (`user_id`) REFERENCES `users`(`id`)
        ON UPDATE CASCADE ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
COMMENT='Preferensi notifikasi per user';

-- ============================================================================
-- 13. TABLE: sessions
-- Sesi login aktif per user
-- ============================================================================

CREATE TABLE `sessions` (
    `id`          CHAR(36) NOT NULL DEFAULT (UUID()),
    `user_id`     CHAR(36) NOT NULL,
    `token`       VARCHAR(500) NOT NULL,
    `device`      VARCHAR(255) DEFAULT NULL,
    `ip_address`  VARCHAR(45) DEFAULT NULL,
    `lokasi`      VARCHAR(255) DEFAULT NULL,
    `is_current`  TINYINT(1) NOT NULL DEFAULT 0,
    `expires_at`  DATETIME NOT NULL,
    `created_at`  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,

    PRIMARY KEY (`id`),
    UNIQUE KEY `uk_sessions_token` (`token`(191)),
    INDEX `idx_sessions_user` (`user_id`),
    INDEX `idx_sessions_expires` (`expires_at`),

    CONSTRAINT `fk_sessions_user`
        FOREIGN KEY (`user_id`) REFERENCES `users`(`id`)
        ON UPDATE CASCADE ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
COMMENT='Sesi login aktif, mendukung multi-device';

-- ============================================================================
-- 14. TABLE: activity_log
-- Log semua aktivitas admin di dashboard
-- ============================================================================

CREATE TABLE `activity_log` (
    `id`          CHAR(36) NOT NULL DEFAULT (UUID()),
    `user_id`     CHAR(36) NOT NULL,
    `aksi`        VARCHAR(500) NOT NULL,
    `detail`      JSON DEFAULT NULL COMMENT 'Detail tambahan dalam JSON',
    `ip_address`  VARCHAR(45) DEFAULT NULL,
    `device`      VARCHAR(255) DEFAULT NULL,
    `created_at`  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,

    PRIMARY KEY (`id`),
    INDEX `idx_activity_user` (`user_id`),
    INDEX `idx_activity_created` (`created_at`),

    CONSTRAINT `fk_activity_user`
        FOREIGN KEY (`user_id`) REFERENCES `users`(`id`)
        ON UPDATE CASCADE ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
COMMENT='Audit log seluruh aktivitas admin';

-- ============================================================================
-- 15. TABLE: pengaturan_sistem
-- Settings global yang bisa diubah dari dashboard
-- ============================================================================

CREATE TABLE `pengaturan_sistem` (
    `id`          CHAR(36) NOT NULL DEFAULT (UUID()),
    `kunci`       VARCHAR(100) NOT NULL,
    `nilai`       TEXT DEFAULT NULL,
    `tipe`        VARCHAR(20) DEFAULT 'text' COMMENT 'text, number, boolean, json',
    `grup`        VARCHAR(50) DEFAULT NULL COMMENT 'Untuk grouping di UI',
    `label`       VARCHAR(255) DEFAULT NULL COMMENT 'Label tampilan',
    `deskripsi`   TEXT DEFAULT NULL,
    `updated_by`  CHAR(36) DEFAULT NULL,
    `updated_at`  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    PRIMARY KEY (`id`),
    UNIQUE KEY `uk_setting_kunci` (`kunci`),

    CONSTRAINT `fk_setting_updater`
        FOREIGN KEY (`updated_by`) REFERENCES `users`(`id`)
        ON UPDATE CASCADE ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
COMMENT='Pengaturan global sistem WBS';

-- ============================================================================
-- 16. TRIGGERS
-- ============================================================================

-- Auto-insert tracking saat pengaduan pertama kali dibuat
DELIMITER //

CREATE TRIGGER `trg_pengaduan_after_insert`
AFTER INSERT ON `pengaduan`
FOR EACH ROW
BEGIN
    -- Buat checklist kosong
    INSERT INTO `checklist_verifikasi` (`pengaduan_id`) VALUES (NEW.`id`);

    -- Buat tracking awal
    INSERT INTO `tracking_status` (`pengaduan_id`, `status_lama`, `status_baru`, `aksi`)
    VALUES (NEW.`id`, NULL, NEW.`status`, 'Laporan masuk ke sistem');
END//

-- Auto-log tracking saat status berubah
CREATE TRIGGER `trg_pengaduan_after_update`
AFTER UPDATE ON `pengaduan`
FOR EACH ROW
BEGIN
    IF OLD.`status` != NEW.`status` THEN
        INSERT INTO `tracking_status` (`pengaduan_id`, `status_lama`, `status_baru`, `aksi`, `assigned_to`)
        VALUES (
            NEW.`id`,
            OLD.`status`,
            NEW.`status`,
            CONCAT('Status diubah dari ', OLD.`status`, ' ke ', NEW.`status`),
            NEW.`assigned_to`
        );
    END IF;
END//

-- Auto-create notif preferences saat user baru
CREATE TRIGGER `trg_users_after_insert`
AFTER INSERT ON `users`
FOR EACH ROW
BEGIN
    INSERT INTO `user_notif_preferences` (`user_id`) VALUES (NEW.`id`);
END//

DELIMITER ;

-- ============================================================================
-- 17. VIEWS
-- ============================================================================

-- View pengaduan lengkap (untuk dashboard & tabel)
CREATE OR REPLACE VIEW `v_pengaduan_lengkap` AS
SELECT
    p.`id`,
    p.`nomor_tiket`,
    p.`judul`,
    p.`status`,
    p.`status_verif`,
    p.`prioritas`,
    p.`tipe_pelaporan`,
    p.`nomor_tiket_lama`,
    p.`created_at`                    AS `tanggal_lapor`,
    p.`updated_at`                    AS `last_update`,
    -- kategori
    k.`id`                            AS `kategori_id`,
    k.`nama`                          AS `kategori_nama`,
    k.`ikon`                          AS `kategori_ikon`,
    k.`warna`                         AS `kategori_warna`,
    -- detail
    dl.`nama_terlapor`,
    dl.`jabatan_terlapor`,
    dl.`lokasi_kejadian`,
    dl.`tanggal_kejadian`,
    dl.`uraian_kejadian`,
    COALESCE(kk.`nama`, dl.`kota_kabupaten_text`) AS `kota_kabupaten`,
    -- assigned
    u.`id`                            AS `assigned_user_id`,
    u.`nama`                          AS `assigned_nama`,
    -- stats
    (SELECT COUNT(*) FROM `files` f WHERE f.`pengaduan_id` = p.`id` AND f.`jenis` = 'bukti') AS `jumlah_bukti`,
    -- checklist
    cv.`kelengkapan_data`,
    cv.`keabsahan_identitas`,
    cv.`relevansi_kategori`,
    cv.`bukti_cukup`,
    cv.`bukan_duplikat`,
    cv.`catatan_verifikator`,
    cv.`hasil_pemeriksaan`
FROM `pengaduan` p
    LEFT JOIN `kategori_pengaduan` k   ON p.`kategori_id` = k.`id`
    LEFT JOIN `detail_laporan` dl      ON dl.`pengaduan_id` = p.`id`
    LEFT JOIN `kota_kabupaten` kk      ON dl.`kota_kabupaten_id` = kk.`id`
    LEFT JOIN `users` u                ON p.`assigned_to` = u.`id`
    LEFT JOIN `checklist_verifikasi` cv ON cv.`pengaduan_id` = p.`id`
WHERE p.`deleted_at` IS NULL;

-- View statistik dashboard
CREATE OR REPLACE VIEW `v_dashboard_stats` AS
SELECT
    COUNT(*)                                                          AS `total_pengaduan`,
    SUM(IF(`status` = 'Baru', 1, 0))                                 AS `total_baru`,
    SUM(IF(`status` = 'Diverifikasi', 1, 0))                         AS `total_diverifikasi`,
    SUM(IF(`status` = 'Dalam Pemeriksaan', 1, 0))                    AS `total_dalam_pemeriksaan`,
    SUM(IF(`status` = 'Selesai', 1, 0))                              AS `total_selesai`,
    SUM(IF(`status` = 'Ditolak', 1, 0))                              AS `total_ditolak`,
    SUM(IF(`status_verif` = 'unverified', 1, 0))                     AS `total_unverified`,
    SUM(IF(`status_verif` = 'pending', 1, 0))                        AS `total_verif_pending`,
    SUM(IF(`status_verif` = 'verified', 1, 0))                       AS `total_verified`,
    CASE
        WHEN COUNT(*) > 0
        THEN ROUND(SUM(IF(`status` = 'Selesai', 1, 0)) / COUNT(*) * 100, 1)
        ELSE 0
    END                                                               AS `rate_selesai_persen`
FROM `pengaduan`
WHERE `deleted_at` IS NULL;

-- View rekap per bulan
CREATE OR REPLACE VIEW `v_rekap_bulanan` AS
SELECT
    DATE_FORMAT(`created_at`, '%Y-%m')                                AS `bulan`,
    COUNT(*)                                                          AS `masuk`,
    SUM(IF(`status` = 'Selesai', 1, 0))                              AS `selesai`,
    SUM(IF(`status` IN ('Dalam Pemeriksaan', 'Diverifikasi'), 1, 0)) AS `dalam_proses`,
    SUM(IF(`status` = 'Ditolak', 1, 0))                              AS `ditolak`
FROM `pengaduan`
WHERE `deleted_at` IS NULL
GROUP BY DATE_FORMAT(`created_at`, '%Y-%m')
ORDER BY `bulan`;

-- View rekap per kategori
CREATE OR REPLACE VIEW `v_rekap_kategori` AS
SELECT
    k.`nama`                                                          AS `kategori`,
    k.`warna`,
    COUNT(p.`id`)                                                     AS `total`,
    SUM(IF(p.`status` = 'Selesai', 1, 0))                            AS `selesai`,
    SUM(IF(p.`status` IN ('Diverifikasi','Dalam Pemeriksaan'), 1, 0)) AS `dalam_proses`,
    SUM(IF(p.`status` = 'Baru', 1, 0))                               AS `baru`,
    SUM(IF(p.`status` = 'Ditolak', 1, 0))                            AS `ditolak`
FROM `kategori_pengaduan` k
    LEFT JOIN `pengaduan` p ON p.`kategori_id` = k.`id` AND p.`deleted_at` IS NULL
WHERE k.`deleted_at` IS NULL AND k.`aktif` = 1
GROUP BY k.`id`, k.`nama`, k.`warna`
ORDER BY `total` DESC;

-- View rekap per kota
CREATE OR REPLACE VIEW `v_rekap_kota` AS
SELECT
    COALESCE(kk.`nama`, dl.`kota_kabupaten_text`, 'Lainnya')         AS `kota`,
    COUNT(p.`id`)                                                     AS `total`,
    SUM(IF(p.`status` = 'Selesai', 1, 0))                            AS `selesai`
FROM `pengaduan` p
    LEFT JOIN `detail_laporan` dl ON dl.`pengaduan_id` = p.`id`
    LEFT JOIN `kota_kabupaten` kk ON dl.`kota_kabupaten_id` = kk.`id`
WHERE p.`deleted_at` IS NULL
GROUP BY COALESCE(kk.`nama`, dl.`kota_kabupaten_text`, 'Lainnya')
ORDER BY `total` DESC;

-- ============================================================================
-- 18. STORED PROCEDURE — Generate Nomor Tiket
-- ============================================================================

DELIMITER //

CREATE PROCEDURE `sp_generate_nomor_tiket`(OUT p_tiket VARCHAR(20))
BEGIN
    DECLARE v_tahun VARCHAR(4);
    DECLARE v_seq INT;

    SET v_tahun = YEAR(NOW());

    SELECT COALESCE(MAX(CAST(SUBSTRING(`nomor_tiket`, 10) AS UNSIGNED)), 0) + 1
    INTO v_seq
    FROM `pengaduan`
    WHERE `nomor_tiket` LIKE CONCAT('WBS-', v_tahun, '-%');

    SET p_tiket = CONCAT('WBS-', v_tahun, '-', LPAD(v_seq, 4, '0'));
END//

DELIMITER ;

-- ============================================================================
-- 19. SEED DATA
-- ============================================================================

-- Kategori pengaduan
INSERT INTO `kategori_pengaduan` (`nama`, `ikon`, `warna`) VALUES
    ('Gratifikasi',              'Gift',            '#4f46e5'),
    ('Pungutan Liar',            'AlertTriangle',   '#f59e0b'),
    ('Benturan Kepentingan',     'Scale',           '#7c3aed'),
    ('Pelanggaran Disiplin ASN', 'UserX',           '#e11d48');

-- Kota/Kabupaten Sumatera Selatan (17)
INSERT INTO `kota_kabupaten` (`nama`) VALUES
    ('Palembang'), ('Prabumulih'), ('Pagar Alam'), ('Lubuklinggau'),
    ('Ogan Komering Ulu'), ('Ogan Komering Ilir'), ('Muara Enim'),
    ('Lahat'), ('Musi Rawas'), ('Musi Banyuasin'), ('Banyuasin'),
    ('Ogan Ilir'), ('Ogan Komering Ulu Timur'), ('Ogan Komering Ulu Selatan'),
    ('Empat Lawang'), ('Penukal Abab Lematang Ilir'), ('Musi Rawas Utara');

-- Users default (password: superadmin123 dan admin123)
-- PENTING: Ganti hash ini di production! Generate via bcrypt di Node.js
-- Hash di bawah adalah placeholder — generate ulang pakai:
--   node -e "require('bcryptjs').hash('superadmin123', 12).then(console.log)"
INSERT INTO `users` (`email`, `password_hash`, `nama`, `nip`, `jabatan`, `unit_kerja`, `role`) VALUES
(
    'superadmin@bkkbn.go.id',
    '$2a$12$LJ3m4ys1rG2dqr7hVPjVVeJzVlBIQ.k5R5ye7GY8kVaLcXqXx9lHW',
    'Drs. Ahmad Fauzan, M.Si',
    '197805152003121002',
    'Kepala Bidang Advokasi dan KIE',
    'BKKBN Provinsi Sumatera Selatan',
    'superadmin'
),
(
    'admin@bkkbn.go.id',
    '$2a$12$LJ3m4ys1rG2dqr7hVPjVVeJzVlBIQ.k5R5ye7GY8kVaLcXqXx9lHW',
    'Siti Rahayu, S.Kom',
    '198912012015022001',
    'Staf IT',
    'BKKBN Provinsi Sumatera Selatan',
    'admin'
);

-- Pengaturan sistem default
INSERT INTO `pengaturan_sistem` (`kunci`, `nilai`, `tipe`, `grup`, `label`, `deskripsi`) VALUES
    ('app_nama',            'WBS BKKBN Sumsel',                     'text',     'umum',       'Nama Aplikasi',            'Nama yang tampil di header dan footer'),
    ('app_deskripsi',       'Whistle Blowing System BKKBN Provinsi Sumatera Selatan', 'text', 'umum', 'Deskripsi Aplikasi', 'Deskripsi singkat aplikasi'),
    ('kontak_email',        'wbs@bkkbn-sumsel.go.id',               'text',     'kontak',     'Email WBS',                'Email kontak publik WBS'),
    ('kontak_telepon',      '(0711) 123-456',                       'text',     'kontak',     'Telepon WBS',              'Nomor telepon layanan WBS'),
    ('jam_operasional',     '08.00 - 16.00 WIB',                    'text',     'kontak',     'Jam Operasional',          'Jam layanan WBS'),
    ('disclaimer_teks',     'Saya menyatakan bahwa informasi yang saya sampaikan adalah benar dan dapat dipertanggungjawabkan.', 'text', 'form', 'Teks Disclaimer', 'Teks persetujuan di form pengaduan'),
    ('maks_file_mb',        '10',                                   'number',   'upload',     'Maks. Ukuran File (MB)',   'Batas maksimum ukuran file upload'),
    ('maks_bukti_file',     '5',                                    'number',   'upload',     'Maks. Jumlah Bukti',       'Batas jumlah file bukti per pengaduan'),
    ('auto_assign',         'false',                                'boolean',  'workflow',   'Auto-assign Laporan',      'Otomatis tugaskan laporan baru ke admin'),
    ('notif_wa_enabled',    'false',                                'boolean',  'notifikasi', 'Notifikasi WhatsApp',      'Kirim notifikasi via WhatsApp ke pelapor');

-- Hero images default
INSERT INTO `hero_images` (`judul`, `url`, `aktif`, `urutan`) VALUES
    ('Integritas & Transparansi',  'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?w=900&q=80', 1, 1),
    ('Pengaduan Online 24/7',      'https://images.unsplash.com/photo-1450101499163-c8848c66ca85?w=900&q=80', 1, 2),
    ('Perlindungan Pelapor',       'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=900&q=80', 1, 3);

-- ============================================================================
-- SELESAI — 16 Tabel + 5 Views + 3 Triggers + 1 Stored Procedure
-- ============================================================================
