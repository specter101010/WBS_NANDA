const { v4: uuidv4 } = require('uuid');
const path   = require('path');
const db     = require('../config/database');
const res_   = require('../utils/response');
const { getPagination, buildMeta } = require('../utils/pagination');
const { generateNomorTiket }       = require('../utils/tiket');
const { logActivity }              = require('../middleware/activityLogger');

/* ─────────────────────────────────────────────
   PUBLIK: Buat laporan baru (tanpa auth)
───────────────────────────────────────────── */
const createPengaduan = async (req, res, next) => {
  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();

    const {
      kategori_id, judul, tipe_pelaporan = 'baru', nomor_tiket_lama,
      // pelapor
      email, nama_lengkap, alamat_pelapor, no_hp,
      // detail
      nama_terlapor, jabatan_terlapor, lokasi_kejadian,
      kota_kabupaten_id, kota_kabupaten_text, tanggal_kejadian, uraian_kejadian,
    } = req.body;

    const nomor_tiket = await generateNomorTiket();
    const pengaduanId = uuidv4();

    // 1. Insert pengaduan utama
    await conn.query(
      `INSERT INTO pengaduan (id, nomor_tiket, kategori_id, tipe_pelaporan, nomor_tiket_lama, judul)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [pengaduanId, nomor_tiket, kategori_id, tipe_pelaporan, nomor_tiket_lama || null, judul]
    );

    // 2. Insert pelapor
    await conn.query(
      `INSERT INTO pelapor (pengaduan_id, email, nama_lengkap, alamat, no_hp)
       VALUES (?, ?, ?, ?, ?)`,
      [pengaduanId, email, nama_lengkap, alamat_pelapor, no_hp]
    );

    // 3. Insert detail laporan
    await conn.query(
      `INSERT INTO detail_laporan
         (pengaduan_id, nama_terlapor, jabatan_terlapor, lokasi_kejadian,
          kota_kabupaten_id, kota_kabupaten_text, tanggal_kejadian, uraian_kejadian)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        pengaduanId, nama_terlapor, jabatan_terlapor || null,
        lokasi_kejadian, kota_kabupaten_id || null,
        kota_kabupaten_text || null, tanggal_kejadian, uraian_kejadian,
      ]
    );

    // 4. Simpan file (KTP + bukti) dari multer
    const files = req.files || {};

    if (files.ktp && files.ktp[0]) {
      const f = files.ktp[0];
      await conn.query(
        `INSERT INTO files (pengaduan_id, jenis, nama_file, path, ukuran, mime_type)
         VALUES (?, 'ktp', ?, ?, ?, ?)`,
        [pengaduanId, f.originalname, f.path, f.size, f.mimetype]
      );
    }

    if (files.bukti && files.bukti.length) {
      for (const f of files.bukti) {
        await conn.query(
          `INSERT INTO files (pengaduan_id, jenis, nama_file, path, ukuran, mime_type)
           VALUES (?, 'bukti', ?, ?, ?, ?)`,
          [pengaduanId, f.originalname, f.path, f.size, f.mimetype]
        );
      }
    }

    await conn.commit();

    return res_.created(res, { nomor_tiket }, 'Laporan berhasil dikirim. Simpan nomor tiket Anda.');
  } catch (err) {
    await conn.rollback();
    next(err);
  } finally {
    conn.release();
  }
};

/* ─────────────────────────────────────────────
   PUBLIK: Cek status laporan via nomor tiket
───────────────────────────────────────────── */
const cekStatus = async (req, res, next) => {
  try {
    const { nomor_tiket } = req.params;

    const [rows] = await db.query(
      `SELECT
         p.nomor_tiket, p.judul, p.status, p.prioritas, p.created_at,
         k.nama AS kategori,
         dl.nama_terlapor, dl.lokasi_kejadian, dl.tanggal_kejadian,
         COALESCE(kk.nama, dl.kota_kabupaten_text) AS kota_kabupaten
       FROM pengaduan p
         LEFT JOIN kategori_pengaduan k ON p.kategori_id = k.id
         LEFT JOIN detail_laporan dl    ON dl.pengaduan_id = p.id
         LEFT JOIN kota_kabupaten kk    ON dl.kota_kabupaten_id = kk.id
       WHERE p.nomor_tiket = ? AND p.deleted_at IS NULL`,
      [nomor_tiket]
    );

    if (!rows.length) return res_.notFound(res, 'Nomor tiket tidak ditemukan');

    // Timeline tracking (tanpa info sensitif)
    const [tracking] = await db.query(
      `SELECT status_lama, status_baru, aksi, created_at
       FROM tracking_status
       WHERE pengaduan_id = (SELECT id FROM pengaduan WHERE nomor_tiket = ?)
       ORDER BY created_at ASC`,
      [nomor_tiket]
    );

    return res_.ok(res, { laporan: rows[0], timeline: tracking });
  } catch (err) {
    next(err);
  }
};

/* ─────────────────────────────────────────────
   ADMIN: List semua pengaduan (dengan filter & pagination)
───────────────────────────────────────────── */
const getAll = async (req, res, next) => {
  try {
    const { page, limit, offset } = getPagination(req.query);
    const {
      status, status_verif, prioritas, kategori_id,
      assigned_to, q, date_from, date_to,
    } = req.query;

    let where  = ['p.deleted_at IS NULL'];
    let params = [];

    if (status)       { where.push('p.status = ?');        params.push(status); }
    if (status_verif) { where.push('p.status_verif = ?');  params.push(status_verif); }
    if (prioritas)    { where.push('p.prioritas = ?');     params.push(prioritas); }
    if (kategori_id)  { where.push('p.kategori_id = ?');   params.push(kategori_id); }
    if (assigned_to)  { where.push('p.assigned_to = ?');   params.push(assigned_to); }
    if (date_from)    { where.push('DATE(p.created_at) >= ?'); params.push(date_from); }
    if (date_to)      { where.push('DATE(p.created_at) <= ?'); params.push(date_to); }
    if (q) {
      where.push('(p.nomor_tiket LIKE ? OR p.judul LIKE ? OR dl.nama_terlapor LIKE ?)');
      params.push(`%${q}%`, `%${q}%`, `%${q}%`);
    }

    const whereStr = `WHERE ${where.join(' AND ')}`;

    const [countRows] = await db.query(
      `SELECT COUNT(*) AS total
       FROM pengaduan p
         LEFT JOIN detail_laporan dl ON dl.pengaduan_id = p.id
       ${whereStr}`,
      params
    );
    const total = countRows[0].total;

    const [rows] = await db.query(
      `SELECT
         p.id, p.nomor_tiket, p.judul, p.status, p.status_verif, p.prioritas,
         p.tipe_pelaporan, p.created_at, p.updated_at,
         k.nama AS kategori_nama, k.warna AS kategori_warna, k.ikon AS kategori_ikon,
         dl.nama_terlapor, dl.tanggal_kejadian,
         COALESCE(kk.nama, dl.kota_kabupaten_text) AS kota_kabupaten,
         u.nama AS assigned_nama,
         (SELECT COUNT(*) FROM files f WHERE f.pengaduan_id = p.id AND f.jenis = 'bukti') AS jumlah_bukti
       FROM pengaduan p
         LEFT JOIN kategori_pengaduan k ON p.kategori_id = k.id
         LEFT JOIN detail_laporan dl    ON dl.pengaduan_id = p.id
         LEFT JOIN kota_kabupaten kk    ON dl.kota_kabupaten_id = kk.id
         LEFT JOIN users u              ON p.assigned_to = u.id
       ${whereStr}
       ORDER BY p.created_at DESC
       LIMIT ? OFFSET ?`,
      [...params, limit, offset]
    );

    return res_.paginated(res, rows, buildMeta(total, page, limit));
  } catch (err) {
    next(err);
  }
};

/* ─────────────────────────────────────────────
   ADMIN: Detail satu pengaduan (view lengkap)
───────────────────────────────────────────── */
const getOne = async (req, res, next) => {
  try {
    const { id } = req.params;

    const [rows] = await db.query(
      `SELECT * FROM v_pengaduan_lengkap WHERE id = ?`,
      [id]
    );
    if (!rows.length) return res_.notFound(res, 'Pengaduan tidak ditemukan');

    // Data pelapor (superadmin saja)
    let pelapor = null;
    if (req.user.role === 'superadmin') {
      const [pl] = await db.query(
        `SELECT email, nama_lengkap, alamat, no_hp, disclaimer_accepted_at
         FROM pelapor WHERE pengaduan_id = ?`,
        [id]
      );
      pelapor = pl[0] || null;
    }

    // File-file
    const [files] = await db.query(
      `SELECT id, jenis, nama_file, path, ukuran, mime_type, created_at
       FROM files WHERE pengaduan_id = ? ORDER BY jenis, created_at`,
      [id]
    );

    // Timeline tracking
    const [tracking] = await db.query(
      `SELECT ts.*, u.nama AS diubah_oleh_nama
       FROM tracking_status ts
         LEFT JOIN users u ON ts.diubah_oleh = u.id
       WHERE ts.pengaduan_id = ?
       ORDER BY ts.created_at ASC`,
      [id]
    );

    return res_.ok(res, { laporan: rows[0], pelapor, files, tracking });
  } catch (err) {
    next(err);
  }
};

/* ─────────────────────────────────────────────
   ADMIN: Update status & assign
───────────────────────────────────────────── */
const updateStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status, prioritas, assigned_to, catatan } = req.body;

    const [existing] = await db.query(
      `SELECT id, status FROM pengaduan WHERE id = ? AND deleted_at IS NULL`,
      [id]
    );
    if (!existing.length) return res_.notFound(res, 'Pengaduan tidak ditemukan');

    const updates = [];
    const params  = [];

    if (status)      { updates.push('status = ?');      params.push(status); }
    if (prioritas)   { updates.push('prioritas = ?');   params.push(prioritas); }
    if (assigned_to !== undefined) {
      updates.push('assigned_to = ?');
      params.push(assigned_to || null);
    }

    if (!updates.length) return res_.badRequest(res, 'Tidak ada field yang diupdate');

    params.push(id);
    await db.query(`UPDATE pengaduan SET ${updates.join(', ')} WHERE id = ?`, params);

    // Tambah catatan ke tracking jika ada
    if (catatan) {
      await db.query(
        `INSERT INTO tracking_status (pengaduan_id, status_lama, status_baru, aksi, assigned_to, diubah_oleh)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [id, existing[0].status, status || existing[0].status, catatan, assigned_to || null, req.user.id]
      );
    }

    await logActivity(req.user.id, `Update pengaduan ${existing[0].id}`, { status, prioritas, assigned_to }, req);
    return res_.ok(res, null, 'Pengaduan berhasil diperbarui');
  } catch (err) {
    next(err);
  }
};

/* ─────────────────────────────────────────────
   ADMIN: Update checklist verifikasi
───────────────────────────────────────────── */
const updateChecklist = async (req, res, next) => {
  try {
    const { id } = req.params;
    const {
      kelengkapan_data, keabsahan_identitas, relevansi_kategori,
      bukti_cukup, bukan_duplikat, catatan_verifikator, hasil_pemeriksaan,
      status_verif,
    } = req.body;

    // Update checklist
    await db.query(
      `UPDATE checklist_verifikasi SET
         kelengkapan_data = COALESCE(?, kelengkapan_data),
         keabsahan_identitas = COALESCE(?, keabsahan_identitas),
         relevansi_kategori = COALESCE(?, relevansi_kategori),
         bukti_cukup = COALESCE(?, bukti_cukup),
         bukan_duplikat = COALESCE(?, bukan_duplikat),
         catatan_verifikator = COALESCE(?, catatan_verifikator),
         hasil_pemeriksaan = COALESCE(?, hasil_pemeriksaan),
         diverifikasi_oleh = ?,
         diverifikasi_pada = NOW()
       WHERE pengaduan_id = ?`,
      [
        kelengkapan_data ?? null, keabsahan_identitas ?? null,
        relevansi_kategori ?? null, bukti_cukup ?? null,
        bukan_duplikat ?? null, catatan_verifikator ?? null,
        hasil_pemeriksaan ?? null, req.user.id, id,
      ]
    );

    // Update status verif di pengaduan jika dikirim
    if (status_verif) {
      await db.query(
        `UPDATE pengaduan SET status_verif = ? WHERE id = ?`,
        [status_verif, id]
      );
    }

    await logActivity(req.user.id, `Update checklist pengaduan ${id}`, null, req);
    return res_.ok(res, null, 'Checklist berhasil diperbarui');
  } catch (err) {
    next(err);
  }
};

/* ─────────────────────────────────────────────
   ADMIN: Soft delete
───────────────────────────────────────────── */
const deletePengaduan = async (req, res, next) => {
  try {
    const { id } = req.params;

    const [existing] = await db.query(
      `SELECT id FROM pengaduan WHERE id = ? AND deleted_at IS NULL`,
      [id]
    );
    if (!existing.length) return res_.notFound(res, 'Pengaduan tidak ditemukan');

    await db.query(`UPDATE pengaduan SET deleted_at = NOW() WHERE id = ?`, [id]);
    await logActivity(req.user.id, `Hapus (soft delete) pengaduan ${id}`, null, req);

    return res_.ok(res, null, 'Pengaduan berhasil dihapus');
  } catch (err) {
    next(err);
  }
};

module.exports = {
  createPengaduan, cekStatus, getAll, getOne,
  updateStatus, updateChecklist, deletePengaduan,
};
