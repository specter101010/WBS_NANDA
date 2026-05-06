-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Waktu pembuatan: 06 Bulan Mei 2026 pada 17.00
-- Versi server: 10.4.32-MariaDB
-- Versi PHP: 8.0.30

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `wbs_bkkbn`
--

DELIMITER $$
--
-- Prosedur
--
CREATE DEFINER=`root`@`localhost` PROCEDURE `sp_generate_nomor_tiket` (OUT `p_tiket` VARCHAR(20))   BEGIN
    DECLARE v_tahun VARCHAR(4);
    DECLARE v_seq INT;

    SET v_tahun = YEAR(NOW());

    SELECT COALESCE(MAX(CAST(SUBSTRING(`nomor_tiket`, 10) AS UNSIGNED)), 0) + 1
    INTO v_seq
    FROM `pengaduan`
    WHERE `nomor_tiket` LIKE CONCAT('WBS-', v_tahun, '-%');

    SET p_tiket = CONCAT('WBS-', v_tahun, '-', LPAD(v_seq, 4, '0'));
END$$

DELIMITER ;

-- --------------------------------------------------------

--
-- Struktur dari tabel `activity_log`
--

CREATE TABLE `activity_log` (
  `id` char(36) NOT NULL DEFAULT uuid(),
  `user_id` char(36) NOT NULL,
  `aksi` varchar(500) NOT NULL,
  `detail` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL COMMENT 'Detail tambahan dalam JSON' CHECK (json_valid(`detail`)),
  `ip_address` varchar(45) DEFAULT NULL,
  `device` varchar(255) DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Audit log seluruh aktivitas admin';

--
-- Dumping data untuk tabel `activity_log`
--

INSERT INTO `activity_log` (`id`, `user_id`, `aksi`, `detail`, `ip_address`, `device`, `created_at`) VALUES
('0794d9e0-3ce9-11f1-bf58-4c50dd9bcf53', '84a701fa-37c2-11f1-bf58-4c50dd9bcf53', 'Login ke dashboard', '{\"email\":\"superadmin@bkkbn.go.id\"}', '::ffff:127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:149.0) Gecko/20100101 Firefox/149.0', '2026-04-21 01:44:07'),
('368ee291-3d25-11f1-b39b-0a0027000013', '84a701fa-37c2-11f1-bf58-4c50dd9bcf53', 'Login ke dashboard', '{\"email\":\"superadmin@bkkbn.go.id\"}', '::ffff:127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:149.0) Gecko/20100101 Firefox/149.0', '2026-04-21 08:55:46'),
('56d4f269-3cde-11f1-bf58-4c50dd9bcf53', '84a701fa-37c2-11f1-bf58-4c50dd9bcf53', 'Login ke dashboard', '{\"email\":\"superadmin@bkkbn.go.id\"}', '::ffff:127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:149.0) Gecko/20100101 Firefox/149.0', '2026-04-21 00:27:36'),
('790f3851-3ce6-11f1-bf58-4c50dd9bcf53', '84a701fa-37c2-11f1-bf58-4c50dd9bcf53', 'Login ke dashboard', '{\"email\":\"superadmin@bkkbn.go.id\"}', '::ffff:127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:149.0) Gecko/20100101 Firefox/149.0', '2026-04-21 01:25:49'),
('9e64be97-3cea-11f1-bf58-4c50dd9bcf53', '84a701fa-37c2-11f1-bf58-4c50dd9bcf53', 'Update kategori 84a0c714-37c2-11f1-bf58-4c50dd9bcf53', NULL, '::ffff:127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:149.0) Gecko/20100101 Firefox/149.0', '2026-04-21 01:55:30'),
('c086c0ec-3ce6-11f1-bf58-4c50dd9bcf53', '84a701fa-37c2-11f1-bf58-4c50dd9bcf53', 'Buat user baru: yasyir@gmail.com', '{\"role\":\"admin\"}', '::ffff:127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:149.0) Gecko/20100101 Firefox/149.0', '2026-04-21 01:27:49'),
('c9904d34-4542-11f1-acdf-4c50dd9bcf53', '84a701fa-37c2-11f1-bf58-4c50dd9bcf53', 'Login ke dashboard', '{\"email\":\"superadmin@bkkbn.go.id\"}', '::ffff:127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:150.0) Gecko/20100101 Firefox/150.0', '2026-05-01 16:47:26'),
('ddf532e7-3d30-11f1-b39b-0a0027000013', '84a701fa-37c2-11f1-bf58-4c50dd9bcf53', 'Login ke dashboard', '{\"email\":\"superadmin@bkkbn.go.id\"}', '::ffff:127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:149.0) Gecko/20100101 Firefox/149.0', '2026-04-21 10:19:11'),
('ed4f641c-3d31-11f1-b39b-0a0027000013', '84a701fa-37c2-11f1-bf58-4c50dd9bcf53', 'Logout dari dashboard', NULL, '::ffff:127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:149.0) Gecko/20100101 Firefox/149.0', '2026-04-21 10:26:46'),
('ff585882-3ce8-11f1-bf58-4c50dd9bcf53', '84a701fa-37c2-11f1-bf58-4c50dd9bcf53', 'Login ke dashboard', '{\"email\":\"superadmin@bkkbn.go.id\"}', '::ffff:127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:149.0) Gecko/20100101 Firefox/149.0', '2026-04-21 01:43:53');

-- --------------------------------------------------------

--
-- Struktur dari tabel `checklist_verifikasi`
--

CREATE TABLE `checklist_verifikasi` (
  `id` char(36) NOT NULL DEFAULT uuid(),
  `pengaduan_id` char(36) NOT NULL,
  `kelengkapan_data` tinyint(1) NOT NULL DEFAULT 0,
  `keabsahan_identitas` tinyint(1) NOT NULL DEFAULT 0,
  `relevansi_kategori` tinyint(1) NOT NULL DEFAULT 0,
  `bukti_cukup` tinyint(1) NOT NULL DEFAULT 0,
  `bukan_duplikat` tinyint(1) NOT NULL DEFAULT 0,
  `catatan_verifikator` text DEFAULT NULL,
  `hasil_pemeriksaan` text DEFAULT NULL,
  `diverifikasi_oleh` char(36) DEFAULT NULL,
  `diverifikasi_pada` datetime DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  `updated_at` datetime NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Checklist & catatan hasil verifikasi per laporan';

--
-- Dumping data untuk tabel `checklist_verifikasi`
--

INSERT INTO `checklist_verifikasi` (`id`, `pengaduan_id`, `kelengkapan_data`, `keabsahan_identitas`, `relevansi_kategori`, `bukti_cukup`, `bukan_duplikat`, `catatan_verifikator`, `hasil_pemeriksaan`, `diverifikasi_oleh`, `diverifikasi_pada`, `created_at`, `updated_at`) VALUES
('6b824a96-3cdb-11f1-bf58-4c50dd9bcf53', 'ab791a64-9a65-4c9f-8d8b-67839e1feaaf', 0, 0, 0, 0, 0, NULL, NULL, NULL, NULL, '2026-04-21 00:06:42', '2026-04-21 00:06:42'),
('6b83e31d-3cdb-11f1-bf58-4c50dd9bcf53', '76f167c4-28dc-4cca-88df-1bdb0a012996', 1, 1, 1, 0, 1, 'Bukti dokumen masih kurang lengkap. Perlu klarifikasi lebih lanjut.', NULL, '84a701fa-37c2-11f1-bf58-4c50dd9bcf53', '2026-04-13 17:06:42', '2026-04-21 00:06:42', '2026-04-21 00:06:42'),
('6b8717cd-3cdb-11f1-bf58-4c50dd9bcf53', 'c8902672-456d-4f8b-a1d3-8459588f4617', 1, 1, 1, 1, 1, 'Semua checklist terpenuhi. Laporan siap diperiksa lebih lanjut.', 'Sedang dilakukan pemanggilan dan klarifikasi kepada terlapor.', '84a701fa-37c2-11f1-bf58-4c50dd9bcf53', '2026-04-06 17:06:42', '2026-04-21 00:06:42', '2026-04-21 00:06:42'),
('6b890342-3cdb-11f1-bf58-4c50dd9bcf53', '91217f88-e139-43cb-b762-2079cf7abab5', 1, 1, 1, 1, 1, 'Laporan valid dan bukti lengkap.', 'Terlapor terbukti melanggar. Telah diberikan sanksi administratif berupa penurunan pangkat sesuai PP No. 94 Tahun 2021. Penerima bantuan yang tidak berhak telah diganti.', '84a701fa-37c2-11f1-bf58-4c50dd9bcf53', '2026-03-21 17:06:42', '2026-04-21 00:06:42', '2026-04-21 00:06:42'),
('6b8b6566-3cdb-11f1-bf58-4c50dd9bcf53', '3009f762-1208-4778-88c8-ec7b26acec9f', 0, 0, 1, 0, 1, 'Laporan tidak memenuhi syarat minimum: identitas terlapor tidak ada, uraian tidak jelas, tidak ada bukti.', NULL, '84a701fa-37c2-11f1-bf58-4c50dd9bcf53', '2026-04-15 17:06:42', '2026-04-21 00:06:42', '2026-04-21 00:06:42'),
('6b8d0f92-3cdb-11f1-bf58-4c50dd9bcf53', 'f57c8b10-7ae0-49ac-ab21-42fa2f0e4d66', 0, 0, 0, 0, 0, NULL, NULL, NULL, NULL, '2026-04-21 00:06:42', '2026-04-21 00:06:42');

-- --------------------------------------------------------

--
-- Struktur dari tabel `detail_laporan`
--

CREATE TABLE `detail_laporan` (
  `id` char(36) NOT NULL DEFAULT uuid(),
  `pengaduan_id` char(36) NOT NULL,
  `nama_terlapor` varchar(255) NOT NULL,
  `jabatan_terlapor` varchar(255) DEFAULT NULL,
  `lokasi_kejadian` varchar(500) NOT NULL,
  `kota_kabupaten_id` char(36) DEFAULT NULL,
  `kota_kabupaten_text` varchar(255) DEFAULT NULL COMMENT 'Fallback jika kota tidak di master',
  `tanggal_kejadian` date NOT NULL,
  `uraian_kejadian` text NOT NULL,
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  `updated_at` datetime NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Detail kejadian: terlapor, lokasi, uraian';

--
-- Dumping data untuk tabel `detail_laporan`
--

INSERT INTO `detail_laporan` (`id`, `pengaduan_id`, `nama_terlapor`, `jabatan_terlapor`, `lokasi_kejadian`, `kota_kabupaten_id`, `kota_kabupaten_text`, `tanggal_kejadian`, `uraian_kejadian`, `created_at`, `updated_at`) VALUES
('6b835a77-3cdb-11f1-bf58-4c50dd9bcf53', 'ab791a64-9a65-4c9f-8d8b-67839e1feaaf', 'Oknum Staf Pelayanan (inisial AS)', 'Staf Administrasi', 'Kantor Kecamatan Ilir Timur I, Palembang', '84a393e8-37c2-11f1-bf58-4c50dd9bcf53', NULL, '2026-03-15', 'Pelapor diminta membayar sejumlah uang di luar biaya resmi untuk pengurusan surat keterangan domisili. Oknum tersebut meminta Rp 150.000 padahal biaya resmi tertera Rp 0 (gratis). Kejadian berlangsung pada pagi hari sekitar pukul 09.00 WIB. Pelapor memiliki bukti kwitansi tidak resmi.', '2026-04-21 00:06:42', '2026-04-21 00:06:42'),
('6b84fba6-3cdb-11f1-bf58-4c50dd9bcf53', '76f167c4-28dc-4cca-88df-1bdb0a012996', 'Bpk. RT (inisial)', 'Kepala Seksi Pengadaan', 'Kantor BKKBN Kab. Prabumulih', '84a3ab1c-37c2-11f1-bf58-4c50dd9bcf53', NULL, '2026-03-01', 'Pelapor mengetahui adanya dugaan pemberian imbalan berupa uang tunai kepada pejabat pengadaan dari rekanan pemenang tender alat kontrasepsi. Nilai gratifikasi diduga mencapai 5% dari nilai kontrak senilai Rp 800 juta. Pelapor memiliki dokumen percakapan sebagai bukti.', '2026-04-21 00:06:42', '2026-04-21 00:06:42'),
('6b87a9f4-3cdb-11f1-bf58-4c50dd9bcf53', 'c8902672-456d-4f8b-a1d3-8459588f4617', 'Inisial: DS', 'Penyuluh KB Ahli Muda', 'Kantor BKKBN Kab. Muara Enim', '84a3ada1-37c2-11f1-bf58-4c50dd9bcf53', NULL, '2026-02-10', 'ASN yang bersangkutan sering tidak hadir ke kantor tanpa keterangan resmi. Dalam 30 hari terakhir tercatat tidak masuk sebanyak 12 hari tanpa izin. Rekan kerja sudah beberapa kali menegur namun tidak diindahkan. Kondisi ini mengganggu pelayanan masyarakat di wilayah tersebut.', '2026-04-21 00:06:42', '2026-04-21 00:06:42'),
('6b89ae41-3cdb-11f1-bf58-4c50dd9bcf53', '91217f88-e139-43cb-b762-2079cf7abab5', 'Ibu YS (inisial)', 'Koordinator Program Keluarga Berencana', 'Kantor BKKBN Kab. Lahat', '84a3ae05-37c2-11f1-bf58-4c50dd9bcf53', NULL, '2026-01-20', 'Pejabat yang bertanggung jawab dalam seleksi penerima bantuan alat kontrasepsi gratis memasukkan nama-nama keluarga dekatnya sebagai penerima manfaat tanpa memenuhi kriteria yang ditetapkan. Terdapat 7 orang anggota keluarga terlapor yang tercantum dalam daftar penerima. Pelapor menyertakan fotokopi dokumen penerima bantuan sebagai bukti.', '2026-04-21 00:06:42', '2026-04-21 00:06:42'),
('6b8bdaeb-3cdb-11f1-bf58-4c50dd9bcf53', '3009f762-1208-4778-88c8-ec7b26acec9f', 'Tidak diketahui', NULL, 'Entah dimana', '84a393e8-37c2-11f1-bf58-4c50dd9bcf53', NULL, '2026-03-01', 'Ada pungutan liar tapi saya tidak mau menyebutkan detailnya karena takut. Tolong diselidiki saja.', '2026-04-21 00:06:42', '2026-04-21 00:06:42'),
('6b8d8d15-3cdb-11f1-bf58-4c50dd9bcf53', 'f57c8b10-7ae0-49ac-ab21-42fa2f0e4d66', 'Inisial: MH', 'Pejabat Pembuat Komitmen (PPK)', 'Kantor BKKBN Provinsi Sumatera Selatan, Palembang', '84a393e8-37c2-11f1-bf58-4c50dd9bcf53', NULL, '2026-04-01', 'Pelapor menduga terjadi penggelembungan harga dalam pengadaan seragam pegawai. Harga per setel seragam yang tercantum dalam dokumen pengadaan sebesar Rp 850.000 sementara harga pasar untuk kualitas yang sama hanya berkisar Rp 400.000 - Rp 500.000. Selisih harga diduga mengalir ke oknum PPK dan rekanan. Total pengadaan untuk 200 pegawai.', '2026-04-21 00:06:42', '2026-04-21 00:06:42');

-- --------------------------------------------------------

--
-- Struktur dari tabel `files`
--

CREATE TABLE `files` (
  `id` char(36) NOT NULL DEFAULT uuid(),
  `pengaduan_id` char(36) DEFAULT NULL,
  `user_id` char(36) DEFAULT NULL,
  `jenis` enum('ktp','bukti','avatar') NOT NULL,
  `nama_file` varchar(500) NOT NULL,
  `path` varchar(1000) NOT NULL,
  `ukuran` bigint(20) DEFAULT NULL COMMENT 'Ukuran file dalam bytes',
  `mime_type` varchar(100) DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='File upload: KTP pelapor, bukti kejadian, avatar user';

-- --------------------------------------------------------

--
-- Struktur dari tabel `hero_images`
--

CREATE TABLE `hero_images` (
  `id` char(36) NOT NULL DEFAULT uuid(),
  `judul` varchar(255) NOT NULL,
  `url` varchar(1000) NOT NULL,
  `aktif` tinyint(1) NOT NULL DEFAULT 1,
  `urutan` int(11) NOT NULL DEFAULT 0,
  `deleted_at` datetime DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  `updated_at` datetime NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Gambar carousel/banner di halaman publik';

--
-- Dumping data untuk tabel `hero_images`
--

INSERT INTO `hero_images` (`id`, `judul`, `url`, `aktif`, `urutan`, `deleted_at`, `created_at`, `updated_at`) VALUES
('5ad90ce1-d8ae-4d10-b63e-2d47dcc4fd21', 'Pengaduan Online 24 Jam', 'https://images.unsplash.com/photo-1450101499163-c8848c66ca85?w=1200&q=80', 1, 2, NULL, '2026-04-21 00:06:42', '2026-04-21 00:06:42'),
('7e2afb07-8ac4-4837-af29-0b4d94cd724a', 'Perlindungan Pelapor Terjamin', 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=1200&q=80', 1, 3, NULL, '2026-04-21 00:06:42', '2026-04-21 00:06:42'),
('84ad6083-37c2-11f1-bf58-4c50dd9bcf53', 'Integritas & Transparansi', 'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?w=900&q=80', 1, 1, NULL, '2026-04-14 12:26:35', '2026-04-14 12:26:35'),
('84ad6a9a-37c2-11f1-bf58-4c50dd9bcf53', 'Pengaduan Online 24/7', 'https://images.unsplash.com/photo-1450101499163-c8848c66ca85?w=900&q=80', 1, 2, NULL, '2026-04-14 12:26:35', '2026-04-14 12:26:35'),
('84ad6b73-37c2-11f1-bf58-4c50dd9bcf53', 'Perlindungan Pelapor', 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=900&q=80', 1, 3, NULL, '2026-04-14 12:26:35', '2026-04-14 12:26:35'),
('f26dcb33-ef08-4366-850e-b16d95eab814', 'Penanganan Cepat & Profesional', 'https://images.unsplash.com/photo-1521791136064-7986c2920216?w=1200&q=80', 0, 4, NULL, '2026-04-21 00:06:42', '2026-04-21 00:06:42');

-- --------------------------------------------------------

--
-- Struktur dari tabel `kategori_pengaduan`
--

CREATE TABLE `kategori_pengaduan` (
  `id` char(36) NOT NULL DEFAULT uuid(),
  `nama` varchar(255) NOT NULL,
  `ikon` varchar(50) DEFAULT NULL COMMENT 'Nama icon (Gift, Scale, dll)',
  `warna` varchar(7) DEFAULT '#4f46e5' COMMENT 'Hex color',
  `aktif` tinyint(1) NOT NULL DEFAULT 1,
  `deleted_at` datetime DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  `updated_at` datetime NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Master kategori jenis pelanggaran';

--
-- Dumping data untuk tabel `kategori_pengaduan`
--

INSERT INTO `kategori_pengaduan` (`id`, `nama`, `ikon`, `warna`, `aktif`, `deleted_at`, `created_at`, `updated_at`) VALUES
('7195ba67-d2ce-4fdf-a94a-918329916381', 'Manipulasi Data', 'FileX', '#0891b2', 1, NULL, '2026-04-21 00:06:41', '2026-04-21 00:06:41'),
('7f533c0f-10dc-447e-823d-e44b0c5ea04a', 'Penyalahgunaan Wewenang', 'Shield', '#b45309', 1, NULL, '2026-04-21 00:06:41', '2026-04-21 00:06:41'),
('84a0a818-37c2-11f1-bf58-4c50dd9bcf53', 'Gratifikasi', 'Gift', '#4f46e5', 1, NULL, '2026-04-14 12:26:35', '2026-04-14 12:26:35'),
('84a0ba07-37c2-11f1-bf58-4c50dd9bcf53', 'Pungutan Liar', 'AlertTriangle', '#f59e0b', 1, NULL, '2026-04-14 12:26:35', '2026-04-14 12:26:35'),
('84a0c714-37c2-11f1-bf58-4c50dd9bcf53', 'Benturan Kepentingan d', 'Scale', '#7c3aed', 1, NULL, '2026-04-14 12:26:35', '2026-04-21 01:55:30'),
('84a0c7b9-37c2-11f1-bf58-4c50dd9bcf53', 'Pelanggaran Disiplin ASN', 'UserX', '#e11d48', 1, NULL, '2026-04-14 12:26:35', '2026-04-14 12:26:35'),
('9eac77bd-63fa-4f48-8fca-0a8c40780043', 'Korupsi Pengadaan', 'ShoppingBag', '#dc2626', 1, NULL, '2026-04-21 00:06:41', '2026-04-21 00:06:41'),
('dba78696-9900-4bb9-8cdf-cc3fcae9dae2', 'Pelecehan / Kekerasan', 'AlertOctagon', '#be123c', 1, NULL, '2026-04-21 00:06:41', '2026-04-21 00:06:41');

-- --------------------------------------------------------

--
-- Struktur dari tabel `kota_kabupaten`
--

CREATE TABLE `kota_kabupaten` (
  `id` char(36) NOT NULL DEFAULT uuid(),
  `nama` varchar(255) NOT NULL,
  `aktif` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` datetime NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Master kota/kabupaten Provinsi Sumatera Selatan';

--
-- Dumping data untuk tabel `kota_kabupaten`
--

INSERT INTO `kota_kabupaten` (`id`, `nama`, `aktif`, `created_at`) VALUES
('84a393e8-37c2-11f1-bf58-4c50dd9bcf53', 'Palembang', 1, '2026-04-14 12:26:35'),
('84a3ab1c-37c2-11f1-bf58-4c50dd9bcf53', 'Prabumulih', 1, '2026-04-14 12:26:35'),
('84a3ac12-37c2-11f1-bf58-4c50dd9bcf53', 'Pagar Alam', 1, '2026-04-14 12:26:35'),
('84a3ac7d-37c2-11f1-bf58-4c50dd9bcf53', 'Lubuklinggau', 1, '2026-04-14 12:26:35'),
('84a3ace4-37c2-11f1-bf58-4c50dd9bcf53', 'Ogan Komering Ulu', 1, '2026-04-14 12:26:35'),
('84a3ad45-37c2-11f1-bf58-4c50dd9bcf53', 'Ogan Komering Ilir', 1, '2026-04-14 12:26:35'),
('84a3ada1-37c2-11f1-bf58-4c50dd9bcf53', 'Muara Enim', 1, '2026-04-14 12:26:35'),
('84a3ae05-37c2-11f1-bf58-4c50dd9bcf53', 'Lahat', 1, '2026-04-14 12:26:35'),
('84a3ae65-37c2-11f1-bf58-4c50dd9bcf53', 'Musi Rawas', 1, '2026-04-14 12:26:35'),
('84a3aebf-37c2-11f1-bf58-4c50dd9bcf53', 'Musi Banyuasin', 1, '2026-04-14 12:26:35'),
('84a3af1a-37c2-11f1-bf58-4c50dd9bcf53', 'Banyuasin', 1, '2026-04-14 12:26:35'),
('84a3af6a-37c2-11f1-bf58-4c50dd9bcf53', 'Ogan Ilir', 1, '2026-04-14 12:26:35'),
('84a3afcb-37c2-11f1-bf58-4c50dd9bcf53', 'Ogan Komering Ulu Timur', 1, '2026-04-14 12:26:35'),
('84a3b024-37c2-11f1-bf58-4c50dd9bcf53', 'Ogan Komering Ulu Selatan', 1, '2026-04-14 12:26:35'),
('84a3b07e-37c2-11f1-bf58-4c50dd9bcf53', 'Empat Lawang', 1, '2026-04-14 12:26:35'),
('84a3b0e0-37c2-11f1-bf58-4c50dd9bcf53', 'Penukal Abab Lematang Ilir', 1, '2026-04-14 12:26:35'),
('84a3b140-37c2-11f1-bf58-4c50dd9bcf53', 'Musi Rawas Utara', 1, '2026-04-14 12:26:35');

-- --------------------------------------------------------

--
-- Struktur dari tabel `notifikasi`
--

CREATE TABLE `notifikasi` (
  `id` char(36) NOT NULL DEFAULT uuid(),
  `user_id` char(36) NOT NULL,
  `pengaduan_id` char(36) DEFAULT NULL,
  `pesan` text NOT NULL,
  `dibaca` tinyint(1) NOT NULL DEFAULT 0,
  `created_at` datetime NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Notifikasi dashboard untuk admin';

-- --------------------------------------------------------

--
-- Struktur dari tabel `pelapor`
--

CREATE TABLE `pelapor` (
  `id` char(36) NOT NULL DEFAULT uuid(),
  `pengaduan_id` char(36) NOT NULL,
  `email` varchar(255) NOT NULL,
  `nama_lengkap` varchar(255) NOT NULL,
  `alamat` text NOT NULL,
  `no_hp` varchar(20) NOT NULL,
  `disclaimer_accepted_at` datetime NOT NULL DEFAULT current_timestamp(),
  `created_at` datetime NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Data diri pelapor — RAHASIA';

--
-- Dumping data untuk tabel `pelapor`
--

INSERT INTO `pelapor` (`id`, `pengaduan_id`, `email`, `nama_lengkap`, `alamat`, `no_hp`, `disclaimer_accepted_at`, `created_at`) VALUES
('6b82f1e5-3cdb-11f1-bf58-4c50dd9bcf53', 'ab791a64-9a65-4c9f-8d8b-67839e1feaaf', 'anonim01@gmail.com', 'Ahmad Wijaya', 'Jl. Merdeka No. 12, Palembang', '081234567890', '2026-04-21 00:06:42', '2026-04-21 00:06:42'),
('6b8431e6-3cdb-11f1-bf58-4c50dd9bcf53', '76f167c4-28dc-4cca-88df-1bdb0a012996', 'pelapor02@yahoo.com', 'Sari Melati', 'Jl. Sudirman Blok C No.5, Prabumulih', '082198765432', '2026-04-21 00:06:42', '2026-04-21 00:06:42'),
('6b8764ee-3cdb-11f1-bf58-4c50dd9bcf53', 'c8902672-456d-4f8b-a1d3-8459588f4617', 'pelapor03@gmail.com', 'Hendra Kurniawan', 'Perumahan Griya Asri No. 23, Muara Enim', '083112345678', '2026-04-21 00:06:42', '2026-04-21 00:06:42'),
('6b895f6a-3cdb-11f1-bf58-4c50dd9bcf53', '91217f88-e139-43cb-b762-2079cf7abab5', 'pelapor04@hotmail.com', 'Nurul Hidayah', 'Jl. A. Yani No. 88, Lahat', '085312345678', '2026-04-21 00:06:42', '2026-04-21 00:06:42'),
('6b8b9d65-3cdb-11f1-bf58-4c50dd9bcf53', '3009f762-1208-4778-88c8-ec7b26acec9f', 'anonimx@gmail.com', 'Tidak Mau Menyebut Nama', 'Tidak diketahui', '08000000000', '2026-04-21 00:06:42', '2026-04-21 00:06:42'),
('6b8d4d9e-3cdb-11f1-bf58-4c50dd9bcf53', 'f57c8b10-7ae0-49ac-ab21-42fa2f0e4d66', 'informan06@gmail.com', 'Bambang Setiawan', 'Jl. Veteran No. 45, Palembang', '087712345678', '2026-04-21 00:06:42', '2026-04-21 00:06:42');

-- --------------------------------------------------------

--
-- Struktur dari tabel `pengaduan`
--

CREATE TABLE `pengaduan` (
  `id` char(36) NOT NULL DEFAULT uuid(),
  `nomor_tiket` varchar(20) NOT NULL COMMENT 'Format: WBS-YYYY-XXXX',
  `kategori_id` char(36) NOT NULL,
  `tipe_pelaporan` enum('baru','lama') NOT NULL DEFAULT 'baru',
  `nomor_tiket_lama` varchar(20) DEFAULT NULL COMMENT 'Jika tipe = lama',
  `judul` varchar(500) NOT NULL,
  `status` enum('Baru','Diverifikasi','Dalam Pemeriksaan','Selesai','Ditolak') NOT NULL DEFAULT 'Baru',
  `status_verif` enum('unverified','pending','verified','rejected') NOT NULL DEFAULT 'unverified',
  `prioritas` enum('Tinggi','Sedang','Rendah') NOT NULL DEFAULT 'Sedang',
  `assigned_to` char(36) DEFAULT NULL,
  `deleted_at` datetime DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  `updated_at` datetime NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Data utama setiap laporan pengaduan WBS';

--
-- Dumping data untuk tabel `pengaduan`
--

INSERT INTO `pengaduan` (`id`, `nomor_tiket`, `kategori_id`, `tipe_pelaporan`, `nomor_tiket_lama`, `judul`, `status`, `status_verif`, `prioritas`, `assigned_to`, `deleted_at`, `created_at`, `updated_at`) VALUES
('3009f762-1208-4778-88c8-ec7b26acec9f', 'WBS-2026-0005', '84a0ba07-37c2-11f1-bf58-4c50dd9bcf53', 'baru', NULL, 'Laporan Tidak Jelas Tanpa Identitas Terlapor', 'Ditolak', 'rejected', 'Rendah', NULL, NULL, '2026-04-15 17:06:42', '2026-04-15 17:06:42'),
('76f167c4-28dc-4cca-88df-1bdb0a012996', 'WBS-2026-0002', '84a0a818-37c2-11f1-bf58-4c50dd9bcf53', 'baru', NULL, 'Indikasi Gratifikasi Pengadaan Alat Kontrasepsi', 'Diverifikasi', 'pending', 'Tinggi', '84a71ffc-37c2-11f1-bf58-4c50dd9bcf53', NULL, '2026-04-13 17:06:42', '2026-04-13 17:06:42'),
('91217f88-e139-43cb-b762-2079cf7abab5', 'WBS-2026-0004', '84a0c714-37c2-11f1-bf58-4c50dd9bcf53', 'baru', NULL, 'Benturan Kepentingan dalam Seleksi Penerima Bantuan', 'Selesai', 'verified', 'Tinggi', '36c978f0-ef5d-4e4a-8594-fdf55baed02d', NULL, '2026-03-21 17:06:42', '2026-03-21 17:06:42'),
('ab791a64-9a65-4c9f-8d8b-67839e1feaaf', 'WBS-2026-0001', '84a0ba07-37c2-11f1-bf58-4c50dd9bcf53', 'baru', NULL, 'Dugaan Pungutan Liar Pengurusan Surat Keterangan', 'Baru', 'unverified', 'Sedang', NULL, NULL, '2026-04-18 17:06:42', '2026-04-18 17:06:42'),
('c8902672-456d-4f8b-a1d3-8459588f4617', 'WBS-2026-0003', '84a0c7b9-37c2-11f1-bf58-4c50dd9bcf53', 'baru', NULL, 'Pelanggaran Disiplin ASN: Tidak Masuk Kerja Tanpa Keterangan', 'Dalam Pemeriksaan', 'verified', 'Rendah', '628cc033-7be8-4a9d-a576-024e548fcf07', NULL, '2026-04-06 17:06:42', '2026-04-06 17:06:42'),
('f57c8b10-7ae0-49ac-ab21-42fa2f0e4d66', 'WBS-2026-0006', '9eac77bd-63fa-4f48-8fca-0a8c40780043', 'baru', NULL, 'Dugaan Korupsi Pengadaan Seragam Pegawai BKKBN', 'Baru', 'unverified', 'Tinggi', NULL, NULL, '2026-04-20 17:06:42', '2026-04-20 17:06:42');

--
-- Trigger `pengaduan`
--
DELIMITER $$
CREATE TRIGGER `trg_pengaduan_after_insert` AFTER INSERT ON `pengaduan` FOR EACH ROW BEGIN
    -- Buat checklist kosong
    INSERT INTO `checklist_verifikasi` (`pengaduan_id`) VALUES (NEW.`id`);

    -- Buat tracking awal
    INSERT INTO `tracking_status` (`pengaduan_id`, `status_lama`, `status_baru`, `aksi`)
    VALUES (NEW.`id`, NULL, NEW.`status`, 'Laporan masuk ke sistem');
END
$$
DELIMITER ;
DELIMITER $$
CREATE TRIGGER `trg_pengaduan_after_update` AFTER UPDATE ON `pengaduan` FOR EACH ROW BEGIN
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
END
$$
DELIMITER ;

-- --------------------------------------------------------

--
-- Struktur dari tabel `pengaturan_sistem`
--

CREATE TABLE `pengaturan_sistem` (
  `id` char(36) NOT NULL DEFAULT uuid(),
  `kunci` varchar(100) NOT NULL,
  `nilai` text DEFAULT NULL,
  `tipe` varchar(20) DEFAULT 'text' COMMENT 'text, number, boolean, json',
  `grup` varchar(50) DEFAULT NULL COMMENT 'Untuk grouping di UI',
  `label` varchar(255) DEFAULT NULL COMMENT 'Label tampilan',
  `deskripsi` text DEFAULT NULL,
  `updated_by` char(36) DEFAULT NULL,
  `updated_at` datetime NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Pengaturan global sistem WBS';

--
-- Dumping data untuk tabel `pengaturan_sistem`
--

INSERT INTO `pengaturan_sistem` (`id`, `kunci`, `nilai`, `tipe`, `grup`, `label`, `deskripsi`, `updated_by`, `updated_at`) VALUES
('8490f077-cb60-491d-96bb-78ebcb343c64', 'notif_email_enabled', 'false', 'boolean', 'notifikasi', 'Notifikasi Email', 'Kirim email konfirmasi otomatis ke pelapor', NULL, '2026-04-21 00:06:42'),
('84aabadf-37c2-11f1-bf58-4c50dd9bcf53', 'app_nama', 'WBS BKKBN Sumsel', 'text', 'umum', 'Nama Aplikasi', 'Nama yang tampil di header dan footer', NULL, '2026-04-14 12:26:35'),
('84aac5f5-37c2-11f1-bf58-4c50dd9bcf53', 'app_deskripsi', 'Whistle Blowing System BKKBN Provinsi Sumatera Selatan', 'text', 'umum', 'Deskripsi Aplikasi', 'Deskripsi singkat aplikasi', NULL, '2026-04-14 12:26:35'),
('84aac725-37c2-11f1-bf58-4c50dd9bcf53', 'kontak_email', 'wbs@bkkbn-sumsel.go.id', 'text', 'kontak', 'Email WBS', 'Email kontak publik WBS', NULL, '2026-04-14 12:26:35'),
('84aac7be-37c2-11f1-bf58-4c50dd9bcf53', 'kontak_telepon', '(0711) 123-456', 'text', 'kontak', 'Telepon WBS', 'Nomor telepon layanan WBS', NULL, '2026-04-14 12:26:35'),
('84aac85c-37c2-11f1-bf58-4c50dd9bcf53', 'jam_operasional', '08.00 - 16.00 WIB', 'text', 'kontak', 'Jam Operasional', 'Jam layanan WBS', NULL, '2026-04-14 12:26:35'),
('84aac8e5-37c2-11f1-bf58-4c50dd9bcf53', 'disclaimer_teks', 'Saya menyatakan bahwa informasi yang saya sampaikan adalah benar dan dapat dipertanggungjawabkan.', 'text', 'form', 'Teks Disclaimer', 'Teks persetujuan di form pengaduan', NULL, '2026-04-14 12:26:35'),
('84aac93d-37c2-11f1-bf58-4c50dd9bcf53', 'maks_file_mb', '10', 'number', 'upload', 'Maks. Ukuran File (MB)', 'Batas maksimum ukuran file upload', NULL, '2026-04-14 12:26:35'),
('84aac9af-37c2-11f1-bf58-4c50dd9bcf53', 'maks_bukti_file', '5', 'number', 'upload', 'Maks. Jumlah Bukti', 'Batas jumlah file bukti per pengaduan', NULL, '2026-04-14 12:26:35'),
('84aaca65-37c2-11f1-bf58-4c50dd9bcf53', 'auto_assign', 'false', 'boolean', 'workflow', 'Auto-assign Laporan', 'Otomatis tugaskan laporan baru ke admin', NULL, '2026-04-14 12:26:35'),
('84aacacc-37c2-11f1-bf58-4c50dd9bcf53', 'notif_wa_enabled', 'false', 'boolean', 'notifikasi', 'Notifikasi WhatsApp', 'Kirim notifikasi via WhatsApp ke pelapor', NULL, '2026-04-14 12:26:35'),
('e2328437-e467-4294-90e1-e74614a0272c', 'batas_hari_selesai', '30', 'number', 'workflow', 'Batas Hari Penyelesaian', 'Target hari maksimum penyelesaian laporan sejak diterima', NULL, '2026-04-21 00:06:42'),
('fde7145a-8971-4c53-a3de-7854c16b3d6c', 'maintenance_mode', 'false', 'boolean', 'umum', 'Mode Maintenance', 'Nonaktifkan form pengaduan publik sementara', NULL, '2026-04-21 00:06:42');

-- --------------------------------------------------------

--
-- Struktur dari tabel `sessions`
--

CREATE TABLE `sessions` (
  `id` char(36) NOT NULL DEFAULT uuid(),
  `user_id` char(36) NOT NULL,
  `token` varchar(500) NOT NULL,
  `device` varchar(255) DEFAULT NULL,
  `ip_address` varchar(45) DEFAULT NULL,
  `lokasi` varchar(255) DEFAULT NULL,
  `is_current` tinyint(1) NOT NULL DEFAULT 0,
  `expires_at` datetime NOT NULL,
  `created_at` datetime NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Sesi login aktif, mendukung multi-device';

--
-- Dumping data untuk tabel `sessions`
--

INSERT INTO `sessions` (`id`, `user_id`, `token`, `device`, `ip_address`, `lokasi`, `is_current`, `expires_at`, `created_at`) VALUES
('0793198c-3ce9-11f1-bf58-4c50dd9bcf53', '84a701fa-37c2-11f1-bf58-4c50dd9bcf53', 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiI4NGE3MDFmYS0zN2MyLTExZjEtYmY1OC00YzUwZGQ5YmNmNTMiLCJpYXQiOjE3NzY3MTA2NDcsImV4cCI6MTc3NjczOTQ0N30.KAzqvswOFVDcN5GY-EJ8adhgl1oGb5JR4zPIUXhJ7jo', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:149.0) Gecko/20100101 Firefox/149.0', '::ffff:127.0.0.1', NULL, 1, '2026-04-21 09:44:07', '2026-04-21 01:44:07'),
('0b50ab38-37fa-11f1-bf58-4c50dd9bcf53', '84a701fa-37c2-11f1-bf58-4c50dd9bcf53', 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiI4NGE3MDFmYS0zN2MyLTExZjEtYmY1OC00YzUwZGQ5YmNmNTMiLCJlbWFpbCI6InN1cGVyYWRtaW5AYmtrYm4uZ28uaWQiLCJyb2xlIjoic3VwZXJhZG1pbiIsImlhdCI6MTc3NjE2ODIzNywiZXhwIjoxNzc2NzczMDM3fQ.7_T74oye3X2bwADT3oH_t_8JARsgKXxSiSC0ZOYIZxc', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:149.0) Gecko/20100101 Firefox/149.0', '::ffff:127.0.0.1', '', 1, '2026-04-21 19:03:57', '2026-04-14 19:03:57'),
('368ab332-3d25-11f1-b39b-0a0027000013', '84a701fa-37c2-11f1-bf58-4c50dd9bcf53', 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiI4NGE3MDFmYS0zN2MyLTExZjEtYmY1OC00YzUwZGQ5YmNmNTMiLCJpYXQiOjE3NzY3MzY1NDYsImV4cCI6MTc3Njc2NTM0Nn0.6D83JK7QE4rQytaGiX6l2C8blnpERzNMhhEp38QB3TM', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:149.0) Gecko/20100101 Firefox/149.0', '::ffff:127.0.0.1', NULL, 1, '2026-04-21 16:55:46', '2026-04-21 08:55:46'),
('56d3c865-3cde-11f1-bf58-4c50dd9bcf53', '84a701fa-37c2-11f1-bf58-4c50dd9bcf53', 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiI4NGE3MDFmYS0zN2MyLTExZjEtYmY1OC00YzUwZGQ5YmNmNTMiLCJpYXQiOjE3NzY3MDYwNTYsImV4cCI6MTc3NjczNDg1Nn0._5GsnOppFHnK44UdCh5Q-s8A-F_Vxo9A7Et3PHZf1AA', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:149.0) Gecko/20100101 Firefox/149.0', '::ffff:127.0.0.1', NULL, 1, '2026-04-21 08:27:36', '2026-04-21 00:27:36'),
('790850ac-3ce6-11f1-bf58-4c50dd9bcf53', '84a701fa-37c2-11f1-bf58-4c50dd9bcf53', 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiI4NGE3MDFmYS0zN2MyLTExZjEtYmY1OC00YzUwZGQ5YmNmNTMiLCJpYXQiOjE3NzY3MDk1NDksImV4cCI6MTc3NjczODM0OX0.d7M6GX9X0rEa3pCdH_dPEIr_VaiCKz3zwx0qRrKByqI', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:149.0) Gecko/20100101 Firefox/149.0', '::ffff:127.0.0.1', NULL, 1, '2026-04-21 09:25:49', '2026-04-21 01:25:49'),
('afeb4e8e-37c2-11f1-bf58-4c50dd9bcf53', '84a701fa-37c2-11f1-bf58-4c50dd9bcf53', 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiI4NGE3MDFmYS0zN2MyLTExZjEtYmY1OC00YzUwZGQ5YmNmNTMiLCJlbWFpbCI6InN1cGVyYWRtaW5AYmtrYm4uZ28uaWQiLCJyb2xlIjoic3VwZXJhZG1pbiIsImlhdCI6MTc3NjE0NDQ2NywiZXhwIjoxNzc2NzQ5MjY3fQ.KuY9wnIc4JP-hZIeMnd-V-aNfgc4ihxweScTZlpTKZM', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:149.0) Gecko/20100101 Firefox/149.0', '::ffff:127.0.0.1', '', 1, '2026-04-21 12:27:47', '2026-04-14 12:27:47'),
('c98944d9-4542-11f1-acdf-4c50dd9bcf53', '84a701fa-37c2-11f1-bf58-4c50dd9bcf53', 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiI4NGE3MDFmYS0zN2MyLTExZjEtYmY1OC00YzUwZGQ5YmNmNTMiLCJpYXQiOjE3Nzc2Mjg4NDYsImV4cCI6MTc3NzY1NzY0Nn0.2g1uPkqsHU-oiTOWgNqNhUo2snf5mSM2-6aF1q8hbl8', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:150.0) Gecko/20100101 Firefox/150.0', '::ffff:127.0.0.1', NULL, 1, '2026-05-02 00:47:26', '2026-05-01 16:47:26'),
('ff57a137-3ce8-11f1-bf58-4c50dd9bcf53', '84a701fa-37c2-11f1-bf58-4c50dd9bcf53', 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiI4NGE3MDFmYS0zN2MyLTExZjEtYmY1OC00YzUwZGQ5YmNmNTMiLCJpYXQiOjE3NzY3MTA2MzMsImV4cCI6MTc3NjczOTQzM30.2G2ILpwt-81VQMk2Z_m30RLkj0U_QBZyyJ-SwWJrIqM', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:149.0) Gecko/20100101 Firefox/149.0', '::ffff:127.0.0.1', NULL, 1, '2026-04-21 09:43:53', '2026-04-21 01:43:53');

-- --------------------------------------------------------

--
-- Struktur dari tabel `tracking_status`
--

CREATE TABLE `tracking_status` (
  `id` char(36) NOT NULL DEFAULT uuid(),
  `pengaduan_id` char(36) NOT NULL,
  `status_lama` enum('Baru','Diverifikasi','Dalam Pemeriksaan','Selesai','Ditolak') DEFAULT NULL,
  `status_baru` enum('Baru','Diverifikasi','Dalam Pemeriksaan','Selesai','Ditolak') NOT NULL,
  `aksi` text NOT NULL COMMENT 'Deskripsi tindakan',
  `assigned_to` char(36) DEFAULT NULL COMMENT 'Siapa yg ditugaskan saat ini',
  `diubah_oleh` char(36) DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Log perubahan status & timeline penanganan';

--
-- Dumping data untuk tabel `tracking_status`
--

INSERT INTO `tracking_status` (`id`, `pengaduan_id`, `status_lama`, `status_baru`, `aksi`, `assigned_to`, `diubah_oleh`, `created_at`) VALUES
('6b826bb3-3cdb-11f1-bf58-4c50dd9bcf53', 'ab791a64-9a65-4c9f-8d8b-67839e1feaaf', NULL, 'Baru', 'Laporan masuk ke sistem', NULL, NULL, '2026-04-21 00:06:42'),
('6b83e535-3cdb-11f1-bf58-4c50dd9bcf53', '76f167c4-28dc-4cca-88df-1bdb0a012996', NULL, 'Diverifikasi', 'Laporan masuk ke sistem', NULL, NULL, '2026-04-21 00:06:42'),
('6b86a961-3cdb-11f1-bf58-4c50dd9bcf53', '76f167c4-28dc-4cca-88df-1bdb0a012996', 'Baru', 'Diverifikasi', 'Laporan telah diverifikasi oleh admin', '84a71ffc-37c2-11f1-bf58-4c50dd9bcf53', '84a701fa-37c2-11f1-bf58-4c50dd9bcf53', '2026-04-13 19:06:42'),
('6b8718e0-3cdb-11f1-bf58-4c50dd9bcf53', 'c8902672-456d-4f8b-a1d3-8459588f4617', NULL, 'Dalam Pemeriksaan', 'Laporan masuk ke sistem', NULL, NULL, '2026-04-21 00:06:42'),
('6b883eb9-3cdb-11f1-bf58-4c50dd9bcf53', 'c8902672-456d-4f8b-a1d3-8459588f4617', 'Baru', 'Diverifikasi', 'Laporan telah diverifikasi oleh admin', '628cc033-7be8-4a9d-a576-024e548fcf07', '84a701fa-37c2-11f1-bf58-4c50dd9bcf53', '2026-04-06 19:06:42'),
('6b889628-3cdb-11f1-bf58-4c50dd9bcf53', 'c8902672-456d-4f8b-a1d3-8459588f4617', 'Diverifikasi', 'Dalam Pemeriksaan', 'Laporan masuk tahap pemeriksaan', '628cc033-7be8-4a9d-a576-024e548fcf07', '84a701fa-37c2-11f1-bf58-4c50dd9bcf53', '2026-04-06 22:06:42'),
('6b8911e2-3cdb-11f1-bf58-4c50dd9bcf53', '91217f88-e139-43cb-b762-2079cf7abab5', NULL, 'Selesai', 'Laporan masuk ke sistem', NULL, NULL, '2026-04-21 00:06:42'),
('6b8a6a89-3cdb-11f1-bf58-4c50dd9bcf53', '91217f88-e139-43cb-b762-2079cf7abab5', 'Baru', 'Diverifikasi', 'Laporan telah diverifikasi oleh admin', '36c978f0-ef5d-4e4a-8594-fdf55baed02d', '84a701fa-37c2-11f1-bf58-4c50dd9bcf53', '2026-03-21 19:06:42'),
('6b8ab2c1-3cdb-11f1-bf58-4c50dd9bcf53', '91217f88-e139-43cb-b762-2079cf7abab5', 'Diverifikasi', 'Dalam Pemeriksaan', 'Laporan masuk tahap pemeriksaan', '36c978f0-ef5d-4e4a-8594-fdf55baed02d', '84a701fa-37c2-11f1-bf58-4c50dd9bcf53', '2026-03-21 22:06:42'),
('6b8af308-3cdb-11f1-bf58-4c50dd9bcf53', '91217f88-e139-43cb-b762-2079cf7abab5', 'Dalam Pemeriksaan', 'Selesai', 'Pemeriksaan selesai. Sanksi telah diberikan kepada terlapor.', '36c978f0-ef5d-4e4a-8594-fdf55baed02d', '84a701fa-37c2-11f1-bf58-4c50dd9bcf53', '2026-03-22 17:06:42'),
('6b8b66f4-3cdb-11f1-bf58-4c50dd9bcf53', '3009f762-1208-4778-88c8-ec7b26acec9f', NULL, 'Ditolak', 'Laporan masuk ke sistem', NULL, NULL, '2026-04-21 00:06:42'),
('6b8c641c-3cdb-11f1-bf58-4c50dd9bcf53', '3009f762-1208-4778-88c8-ec7b26acec9f', 'Baru', 'Diverifikasi', 'Laporan telah diverifikasi oleh admin', NULL, '84a701fa-37c2-11f1-bf58-4c50dd9bcf53', '2026-04-15 19:06:42'),
('6b8ca992-3cdb-11f1-bf58-4c50dd9bcf53', '3009f762-1208-4778-88c8-ec7b26acec9f', 'Diverifikasi', 'Ditolak', 'Laporan ditolak karena tidak memenuhi persyaratan minimum.', NULL, '84a701fa-37c2-11f1-bf58-4c50dd9bcf53', '2026-04-15 20:06:42'),
('6b8d1125-3cdb-11f1-bf58-4c50dd9bcf53', 'f57c8b10-7ae0-49ac-ab21-42fa2f0e4d66', NULL, 'Baru', 'Laporan masuk ke sistem', NULL, NULL, '2026-04-21 00:06:42');

-- --------------------------------------------------------

--
-- Struktur dari tabel `users`
--

CREATE TABLE `users` (
  `id` char(36) NOT NULL DEFAULT uuid(),
  `email` varchar(255) NOT NULL,
  `password_hash` varchar(255) NOT NULL,
  `nama` varchar(255) NOT NULL,
  `nip` varchar(18) DEFAULT NULL,
  `jabatan` varchar(255) DEFAULT NULL,
  `unit_kerja` varchar(255) DEFAULT NULL,
  `role` enum('superadmin','admin') NOT NULL DEFAULT 'admin',
  `avatar_path` varchar(500) DEFAULT NULL,
  `email_alt` varchar(255) DEFAULT NULL,
  `no_hp` varchar(20) DEFAULT NULL,
  `alamat` text DEFAULT NULL,
  `status` enum('aktif','nonaktif') NOT NULL DEFAULT 'aktif',
  `two_fa_enabled` tinyint(1) NOT NULL DEFAULT 0,
  `two_fa_secret` varchar(255) DEFAULT NULL,
  `api_key` varchar(255) DEFAULT NULL,
  `last_login` datetime DEFAULT NULL,
  `deleted_at` datetime DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  `updated_at` datetime NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Admin dan Super Admin yang login ke dashboard WBS';

--
-- Dumping data untuk tabel `users`
--

INSERT INTO `users` (`id`, `email`, `password_hash`, `nama`, `nip`, `jabatan`, `unit_kerja`, `role`, `avatar_path`, `email_alt`, `no_hp`, `alamat`, `status`, `two_fa_enabled`, `two_fa_secret`, `api_key`, `last_login`, `deleted_at`, `created_at`, `updated_at`) VALUES
('36c978f0-ef5d-4e4a-8594-fdf55baed02d', 'pemeriksa@bkkbn.go.id', '$2a$12$ZJ3vk.BZsadNvEpw9ONJoeUCQ.JKSyex.RyqebaQtNzPZzFvBeHkG', 'Dewi Kusuma, M.H', '198503222010122003', 'Kepala Sub Bidang Pengawasan', 'BKKBN Provinsi Sumatera Selatan', 'admin', NULL, NULL, NULL, NULL, 'aktif', 0, NULL, NULL, NULL, NULL, '2026-04-21 00:06:42', '2026-04-21 00:06:42'),
('628cc033-7be8-4a9d-a576-024e548fcf07', 'verifikator@bkkbn.go.id', '$2a$12$K/cu5zM5BPwBUZ7Ba96lAeWmngLXH3LhJJMmunFcK.mcma99h3CJe', 'Budi Santoso, S.H', '199001152018031001', 'Staf Hukum dan Pengawasan', 'BKKBN Provinsi Sumatera Selatan', 'admin', NULL, NULL, NULL, NULL, 'aktif', 0, NULL, NULL, NULL, NULL, '2026-04-21 00:06:42', '2026-04-21 00:06:42'),
('7b30f7a0-828b-4a9c-813d-2d8fd92ab7f9', 'yasyir@gmail.com', '$2a$12$Y/KCG80HaMolMhi55h6qEuIo70YCfKUhSKqJVJvSW/XQT2ndEYI4u', 'yasyirtes', NULL, NULL, NULL, 'admin', NULL, NULL, NULL, NULL, 'aktif', 0, NULL, NULL, NULL, NULL, '2026-04-21 01:27:49', '2026-04-21 01:27:49'),
('84a701fa-37c2-11f1-bf58-4c50dd9bcf53', 'superadmin@bkkbn.go.id', '$2a$12$T0R.Hz3KV9vxM33Dts5UaOhztLeJBlyQQne2T.nbSaSpX.x9dwowe', 'Drs. Ahmad Fauzan, M.Si', '197805152003121002', 'Kepala Bidang Advokasi dan KIE', 'BKKBN Provinsi Sumatera Selatan', 'superadmin', NULL, NULL, NULL, NULL, 'aktif', 0, NULL, NULL, '2026-05-01 16:47:26', NULL, '2026-04-14 12:26:35', '2026-05-01 16:47:26'),
('84a71ffc-37c2-11f1-bf58-4c50dd9bcf53', 'admin@bkkbn.go.id', '$2a$12$hZ7MmoWVGJT4sOiaSxJbJu6YxYTWu9g11vJ17rKAvH8fubBniR2Va', 'Siti Rahayu, S.Kom', '198912012015022001', 'Staf IT', 'BKKBN Provinsi Sumatera Selatan', 'admin', NULL, NULL, NULL, NULL, 'aktif', 0, NULL, NULL, NULL, NULL, '2026-04-14 12:26:35', '2026-04-14 12:26:45');

--
-- Trigger `users`
--
DELIMITER $$
CREATE TRIGGER `trg_users_after_insert` AFTER INSERT ON `users` FOR EACH ROW BEGIN
    INSERT INTO `user_notif_preferences` (`user_id`) VALUES (NEW.`id`);
END
$$
DELIMITER ;

-- --------------------------------------------------------

--
-- Struktur dari tabel `user_notif_preferences`
--

CREATE TABLE `user_notif_preferences` (
  `id` char(36) NOT NULL DEFAULT uuid(),
  `user_id` char(36) NOT NULL,
  `laporan_baru` tinyint(1) NOT NULL DEFAULT 1,
  `status_update` tinyint(1) NOT NULL DEFAULT 1,
  `verifikasi` tinyint(1) NOT NULL DEFAULT 1,
  `laporan_selesai` tinyint(1) NOT NULL DEFAULT 0,
  `pengguna_baru` tinyint(1) NOT NULL DEFAULT 1,
  `email_digest` tinyint(1) NOT NULL DEFAULT 0,
  `updated_at` datetime NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Preferensi notifikasi per user';

--
-- Dumping data untuk tabel `user_notif_preferences`
--

INSERT INTO `user_notif_preferences` (`id`, `user_id`, `laporan_baru`, `status_update`, `verifikasi`, `laporan_selesai`, `pengguna_baru`, `email_digest`, `updated_at`) VALUES
('6b5897ea-3cdb-11f1-bf58-4c50dd9bcf53', '628cc033-7be8-4a9d-a576-024e548fcf07', 1, 1, 1, 0, 1, 0, '2026-04-21 00:06:42'),
('6b7bba8a-3cdb-11f1-bf58-4c50dd9bcf53', '36c978f0-ef5d-4e4a-8594-fdf55baed02d', 1, 1, 1, 0, 1, 0, '2026-04-21 00:06:42'),
('84a71e7a-37c2-11f1-bf58-4c50dd9bcf53', '84a701fa-37c2-11f1-bf58-4c50dd9bcf53', 1, 1, 1, 0, 1, 0, '2026-04-14 12:26:35'),
('84a72165-37c2-11f1-bf58-4c50dd9bcf53', '84a71ffc-37c2-11f1-bf58-4c50dd9bcf53', 1, 1, 1, 0, 1, 0, '2026-04-14 12:26:35'),
('c082f2aa-3ce6-11f1-bf58-4c50dd9bcf53', '7b30f7a0-828b-4a9c-813d-2d8fd92ab7f9', 1, 1, 1, 0, 1, 0, '2026-04-21 01:27:49');

-- --------------------------------------------------------

--
-- Stand-in struktur untuk tampilan `v_dashboard_stats`
-- (Lihat di bawah untuk tampilan aktual)
--
CREATE TABLE `v_dashboard_stats` (
`total_pengaduan` bigint(21)
,`total_baru` decimal(22,0)
,`total_diverifikasi` decimal(22,0)
,`total_dalam_pemeriksaan` decimal(22,0)
,`total_selesai` decimal(22,0)
,`total_ditolak` decimal(22,0)
,`total_unverified` decimal(22,0)
,`total_verif_pending` decimal(22,0)
,`total_verified` decimal(22,0)
,`rate_selesai_persen` decimal(27,1)
);

-- --------------------------------------------------------

--
-- Stand-in struktur untuk tampilan `v_pengaduan_lengkap`
-- (Lihat di bawah untuk tampilan aktual)
--
CREATE TABLE `v_pengaduan_lengkap` (
`id` char(36)
,`nomor_tiket` varchar(20)
,`judul` varchar(500)
,`status` enum('Baru','Diverifikasi','Dalam Pemeriksaan','Selesai','Ditolak')
,`status_verif` enum('unverified','pending','verified','rejected')
,`prioritas` enum('Tinggi','Sedang','Rendah')
,`tipe_pelaporan` enum('baru','lama')
,`nomor_tiket_lama` varchar(20)
,`tanggal_lapor` datetime
,`last_update` datetime
,`kategori_id` char(36)
,`kategori_nama` varchar(255)
,`kategori_ikon` varchar(50)
,`kategori_warna` varchar(7)
,`nama_terlapor` varchar(255)
,`jabatan_terlapor` varchar(255)
,`lokasi_kejadian` varchar(500)
,`tanggal_kejadian` date
,`uraian_kejadian` text
,`kota_kabupaten` varchar(255)
,`assigned_user_id` char(36)
,`assigned_nama` varchar(255)
,`jumlah_bukti` bigint(21)
,`kelengkapan_data` tinyint(1)
,`keabsahan_identitas` tinyint(1)
,`relevansi_kategori` tinyint(1)
,`bukti_cukup` tinyint(1)
,`bukan_duplikat` tinyint(1)
,`catatan_verifikator` text
,`hasil_pemeriksaan` text
);

-- --------------------------------------------------------

--
-- Stand-in struktur untuk tampilan `v_rekap_bulanan`
-- (Lihat di bawah untuk tampilan aktual)
--
CREATE TABLE `v_rekap_bulanan` (
`bulan` varchar(7)
,`masuk` bigint(21)
,`selesai` decimal(22,0)
,`dalam_proses` decimal(22,0)
,`ditolak` decimal(22,0)
);

-- --------------------------------------------------------

--
-- Stand-in struktur untuk tampilan `v_rekap_kategori`
-- (Lihat di bawah untuk tampilan aktual)
--
CREATE TABLE `v_rekap_kategori` (
`kategori` varchar(255)
,`warna` varchar(7)
,`total` bigint(21)
,`selesai` decimal(22,0)
,`dalam_proses` decimal(22,0)
,`baru` decimal(22,0)
,`ditolak` decimal(22,0)
);

-- --------------------------------------------------------

--
-- Stand-in struktur untuk tampilan `v_rekap_kota`
-- (Lihat di bawah untuk tampilan aktual)
--
CREATE TABLE `v_rekap_kota` (
`kota` varchar(255)
,`total` bigint(21)
,`selesai` decimal(22,0)
);

-- --------------------------------------------------------

--
-- Struktur untuk view `v_dashboard_stats`
--
DROP TABLE IF EXISTS `v_dashboard_stats`;

CREATE ALGORITHM=UNDEFINED DEFINER=`root`@`localhost` SQL SECURITY DEFINER VIEW `v_dashboard_stats`  AS SELECT count(0) AS `total_pengaduan`, sum(if(`pengaduan`.`status` = 'Baru',1,0)) AS `total_baru`, sum(if(`pengaduan`.`status` = 'Diverifikasi',1,0)) AS `total_diverifikasi`, sum(if(`pengaduan`.`status` = 'Dalam Pemeriksaan',1,0)) AS `total_dalam_pemeriksaan`, sum(if(`pengaduan`.`status` = 'Selesai',1,0)) AS `total_selesai`, sum(if(`pengaduan`.`status` = 'Ditolak',1,0)) AS `total_ditolak`, sum(if(`pengaduan`.`status_verif` = 'unverified',1,0)) AS `total_unverified`, sum(if(`pengaduan`.`status_verif` = 'pending',1,0)) AS `total_verif_pending`, sum(if(`pengaduan`.`status_verif` = 'verified',1,0)) AS `total_verified`, CASE WHEN count(0) > 0 THEN round(sum(if(`pengaduan`.`status` = 'Selesai',1,0)) / count(0) * 100,1) ELSE 0 END AS `rate_selesai_persen` FROM `pengaduan` WHERE `pengaduan`.`deleted_at` is null ;

-- --------------------------------------------------------

--
-- Struktur untuk view `v_pengaduan_lengkap`
--
DROP TABLE IF EXISTS `v_pengaduan_lengkap`;

CREATE ALGORITHM=UNDEFINED DEFINER=`root`@`localhost` SQL SECURITY DEFINER VIEW `v_pengaduan_lengkap`  AS SELECT `p`.`id` AS `id`, `p`.`nomor_tiket` AS `nomor_tiket`, `p`.`judul` AS `judul`, `p`.`status` AS `status`, `p`.`status_verif` AS `status_verif`, `p`.`prioritas` AS `prioritas`, `p`.`tipe_pelaporan` AS `tipe_pelaporan`, `p`.`nomor_tiket_lama` AS `nomor_tiket_lama`, `p`.`created_at` AS `tanggal_lapor`, `p`.`updated_at` AS `last_update`, `k`.`id` AS `kategori_id`, `k`.`nama` AS `kategori_nama`, `k`.`ikon` AS `kategori_ikon`, `k`.`warna` AS `kategori_warna`, `dl`.`nama_terlapor` AS `nama_terlapor`, `dl`.`jabatan_terlapor` AS `jabatan_terlapor`, `dl`.`lokasi_kejadian` AS `lokasi_kejadian`, `dl`.`tanggal_kejadian` AS `tanggal_kejadian`, `dl`.`uraian_kejadian` AS `uraian_kejadian`, coalesce(`kk`.`nama`,`dl`.`kota_kabupaten_text`) AS `kota_kabupaten`, `u`.`id` AS `assigned_user_id`, `u`.`nama` AS `assigned_nama`, (select count(0) from `files` `f` where `f`.`pengaduan_id` = `p`.`id` and `f`.`jenis` = 'bukti') AS `jumlah_bukti`, `cv`.`kelengkapan_data` AS `kelengkapan_data`, `cv`.`keabsahan_identitas` AS `keabsahan_identitas`, `cv`.`relevansi_kategori` AS `relevansi_kategori`, `cv`.`bukti_cukup` AS `bukti_cukup`, `cv`.`bukan_duplikat` AS `bukan_duplikat`, `cv`.`catatan_verifikator` AS `catatan_verifikator`, `cv`.`hasil_pemeriksaan` AS `hasil_pemeriksaan` FROM (((((`pengaduan` `p` left join `kategori_pengaduan` `k` on(`p`.`kategori_id` = `k`.`id`)) left join `detail_laporan` `dl` on(`dl`.`pengaduan_id` = `p`.`id`)) left join `kota_kabupaten` `kk` on(`dl`.`kota_kabupaten_id` = `kk`.`id`)) left join `users` `u` on(`p`.`assigned_to` = `u`.`id`)) left join `checklist_verifikasi` `cv` on(`cv`.`pengaduan_id` = `p`.`id`)) WHERE `p`.`deleted_at` is null ;

-- --------------------------------------------------------

--
-- Struktur untuk view `v_rekap_bulanan`
--
DROP TABLE IF EXISTS `v_rekap_bulanan`;

CREATE ALGORITHM=UNDEFINED DEFINER=`root`@`localhost` SQL SECURITY DEFINER VIEW `v_rekap_bulanan`  AS SELECT date_format(`pengaduan`.`created_at`,'%Y-%m') AS `bulan`, count(0) AS `masuk`, sum(if(`pengaduan`.`status` = 'Selesai',1,0)) AS `selesai`, sum(if(`pengaduan`.`status` in ('Dalam Pemeriksaan','Diverifikasi'),1,0)) AS `dalam_proses`, sum(if(`pengaduan`.`status` = 'Ditolak',1,0)) AS `ditolak` FROM `pengaduan` WHERE `pengaduan`.`deleted_at` is null GROUP BY date_format(`pengaduan`.`created_at`,'%Y-%m') ORDER BY date_format(`pengaduan`.`created_at`,'%Y-%m') ASC ;

-- --------------------------------------------------------

--
-- Struktur untuk view `v_rekap_kategori`
--
DROP TABLE IF EXISTS `v_rekap_kategori`;

CREATE ALGORITHM=UNDEFINED DEFINER=`root`@`localhost` SQL SECURITY DEFINER VIEW `v_rekap_kategori`  AS SELECT `k`.`nama` AS `kategori`, `k`.`warna` AS `warna`, count(`p`.`id`) AS `total`, sum(if(`p`.`status` = 'Selesai',1,0)) AS `selesai`, sum(if(`p`.`status` in ('Diverifikasi','Dalam Pemeriksaan'),1,0)) AS `dalam_proses`, sum(if(`p`.`status` = 'Baru',1,0)) AS `baru`, sum(if(`p`.`status` = 'Ditolak',1,0)) AS `ditolak` FROM (`kategori_pengaduan` `k` left join `pengaduan` `p` on(`p`.`kategori_id` = `k`.`id` and `p`.`deleted_at` is null)) WHERE `k`.`deleted_at` is null AND `k`.`aktif` = 1 GROUP BY `k`.`id`, `k`.`nama`, `k`.`warna` ORDER BY count(`p`.`id`) DESC ;

-- --------------------------------------------------------

--
-- Struktur untuk view `v_rekap_kota`
--
DROP TABLE IF EXISTS `v_rekap_kota`;

CREATE ALGORITHM=UNDEFINED DEFINER=`root`@`localhost` SQL SECURITY DEFINER VIEW `v_rekap_kota`  AS SELECT coalesce(`kk`.`nama`,`dl`.`kota_kabupaten_text`,'Lainnya') AS `kota`, count(`p`.`id`) AS `total`, sum(if(`p`.`status` = 'Selesai',1,0)) AS `selesai` FROM ((`pengaduan` `p` left join `detail_laporan` `dl` on(`dl`.`pengaduan_id` = `p`.`id`)) left join `kota_kabupaten` `kk` on(`dl`.`kota_kabupaten_id` = `kk`.`id`)) WHERE `p`.`deleted_at` is null GROUP BY coalesce(`kk`.`nama`,`dl`.`kota_kabupaten_text`,'Lainnya') ORDER BY count(`p`.`id`) DESC ;

--
-- Indexes for dumped tables
--

--
-- Indeks untuk tabel `activity_log`
--
ALTER TABLE `activity_log`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_activity_user` (`user_id`),
  ADD KEY `idx_activity_created` (`created_at`);

--
-- Indeks untuk tabel `checklist_verifikasi`
--
ALTER TABLE `checklist_verifikasi`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uk_checklist_pengaduan` (`pengaduan_id`),
  ADD KEY `fk_checklist_verifikator` (`diverifikasi_oleh`);

--
-- Indeks untuk tabel `detail_laporan`
--
ALTER TABLE `detail_laporan`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uk_detail_pengaduan` (`pengaduan_id`),
  ADD KEY `idx_detail_kota` (`kota_kabupaten_id`);

--
-- Indeks untuk tabel `files`
--
ALTER TABLE `files`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_files_pengaduan` (`pengaduan_id`),
  ADD KEY `idx_files_user` (`user_id`),
  ADD KEY `idx_files_jenis` (`jenis`);

--
-- Indeks untuk tabel `hero_images`
--
ALTER TABLE `hero_images`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_hero_aktif` (`aktif`,`urutan`);

--
-- Indeks untuk tabel `kategori_pengaduan`
--
ALTER TABLE `kategori_pengaduan`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uk_kategori_nama` (`nama`),
  ADD KEY `idx_kategori_aktif` (`aktif`);

--
-- Indeks untuk tabel `kota_kabupaten`
--
ALTER TABLE `kota_kabupaten`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uk_kota_nama` (`nama`);

--
-- Indeks untuk tabel `notifikasi`
--
ALTER TABLE `notifikasi`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_notif_user` (`user_id`,`dibaca`),
  ADD KEY `idx_notif_created` (`created_at`),
  ADD KEY `fk_notif_pengaduan` (`pengaduan_id`);

--
-- Indeks untuk tabel `pelapor`
--
ALTER TABLE `pelapor`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uk_pelapor_pengaduan` (`pengaduan_id`);

--
-- Indeks untuk tabel `pengaduan`
--
ALTER TABLE `pengaduan`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uk_pengaduan_tiket` (`nomor_tiket`),
  ADD KEY `idx_pengaduan_status` (`status`),
  ADD KEY `idx_pengaduan_status_verif` (`status_verif`),
  ADD KEY `idx_pengaduan_kategori` (`kategori_id`),
  ADD KEY `idx_pengaduan_prioritas` (`prioritas`),
  ADD KEY `idx_pengaduan_assigned` (`assigned_to`),
  ADD KEY `idx_pengaduan_created` (`created_at`),
  ADD KEY `idx_pengaduan_deleted` (`deleted_at`);

--
-- Indeks untuk tabel `pengaturan_sistem`
--
ALTER TABLE `pengaturan_sistem`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uk_setting_kunci` (`kunci`),
  ADD KEY `fk_setting_updater` (`updated_by`);

--
-- Indeks untuk tabel `sessions`
--
ALTER TABLE `sessions`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uk_sessions_token` (`token`(191)),
  ADD KEY `idx_sessions_user` (`user_id`),
  ADD KEY `idx_sessions_expires` (`expires_at`);

--
-- Indeks untuk tabel `tracking_status`
--
ALTER TABLE `tracking_status`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_tracking_pengaduan` (`pengaduan_id`),
  ADD KEY `idx_tracking_created` (`created_at`),
  ADD KEY `fk_tracking_assigned` (`assigned_to`),
  ADD KEY `fk_tracking_diubah` (`diubah_oleh`);

--
-- Indeks untuk tabel `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uk_users_email` (`email`),
  ADD UNIQUE KEY `uk_users_api_key` (`api_key`),
  ADD KEY `idx_users_role` (`role`),
  ADD KEY `idx_users_status` (`status`),
  ADD KEY `idx_users_deleted` (`deleted_at`);

--
-- Indeks untuk tabel `user_notif_preferences`
--
ALTER TABLE `user_notif_preferences`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uk_notif_prefs_user` (`user_id`);

--
-- Ketidakleluasaan untuk tabel pelimpahan (Dumped Tables)
--

--
-- Ketidakleluasaan untuk tabel `activity_log`
--
ALTER TABLE `activity_log`
  ADD CONSTRAINT `fk_activity_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Ketidakleluasaan untuk tabel `checklist_verifikasi`
--
ALTER TABLE `checklist_verifikasi`
  ADD CONSTRAINT `fk_checklist_pengaduan` FOREIGN KEY (`pengaduan_id`) REFERENCES `pengaduan` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_checklist_verifikator` FOREIGN KEY (`diverifikasi_oleh`) REFERENCES `users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE;

--
-- Ketidakleluasaan untuk tabel `detail_laporan`
--
ALTER TABLE `detail_laporan`
  ADD CONSTRAINT `fk_detail_kota` FOREIGN KEY (`kota_kabupaten_id`) REFERENCES `kota_kabupaten` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_detail_pengaduan` FOREIGN KEY (`pengaduan_id`) REFERENCES `pengaduan` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Ketidakleluasaan untuk tabel `files`
--
ALTER TABLE `files`
  ADD CONSTRAINT `fk_files_pengaduan` FOREIGN KEY (`pengaduan_id`) REFERENCES `pengaduan` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_files_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE;

--
-- Ketidakleluasaan untuk tabel `notifikasi`
--
ALTER TABLE `notifikasi`
  ADD CONSTRAINT `fk_notif_pengaduan` FOREIGN KEY (`pengaduan_id`) REFERENCES `pengaduan` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_notif_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Ketidakleluasaan untuk tabel `pelapor`
--
ALTER TABLE `pelapor`
  ADD CONSTRAINT `fk_pelapor_pengaduan` FOREIGN KEY (`pengaduan_id`) REFERENCES `pengaduan` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Ketidakleluasaan untuk tabel `pengaduan`
--
ALTER TABLE `pengaduan`
  ADD CONSTRAINT `fk_pengaduan_assigned` FOREIGN KEY (`assigned_to`) REFERENCES `users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_pengaduan_kategori` FOREIGN KEY (`kategori_id`) REFERENCES `kategori_pengaduan` (`id`) ON UPDATE CASCADE;

--
-- Ketidakleluasaan untuk tabel `pengaturan_sistem`
--
ALTER TABLE `pengaturan_sistem`
  ADD CONSTRAINT `fk_setting_updater` FOREIGN KEY (`updated_by`) REFERENCES `users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE;

--
-- Ketidakleluasaan untuk tabel `sessions`
--
ALTER TABLE `sessions`
  ADD CONSTRAINT `fk_sessions_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Ketidakleluasaan untuk tabel `tracking_status`
--
ALTER TABLE `tracking_status`
  ADD CONSTRAINT `fk_tracking_assigned` FOREIGN KEY (`assigned_to`) REFERENCES `users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_tracking_diubah` FOREIGN KEY (`diubah_oleh`) REFERENCES `users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_tracking_pengaduan` FOREIGN KEY (`pengaduan_id`) REFERENCES `pengaduan` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Ketidakleluasaan untuk tabel `user_notif_preferences`
--
ALTER TABLE `user_notif_preferences`
  ADD CONSTRAINT `fk_notif_prefs_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
