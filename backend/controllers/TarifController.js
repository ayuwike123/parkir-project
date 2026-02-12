const pool = require('../config/database');

/**
 * Tarif Controller
 * CRUD untuk tabel tarif_parkir
 */
class TarifController {
  // GET /api/tarif
  static async getAll(req, res, next) {
    try {
      const [rows] = await pool.execute(
        `SELECT t.id, t.jenis_kendaraan_id, j.nama_jenis, t.area_parkir_id, a.nama_area, t.tarif_per_jam, t.tarif_per_hari
         FROM tarif_parkir t
         LEFT JOIN jenis_kendaraan j ON t.jenis_kendaraan_id = j.id
         LEFT JOIN area_parkir a ON t.area_parkir_id = a.id
         ORDER BY a.nama_area, j.nama_jenis`
      );
      res.status(200).json({ success: true, data: rows, total: rows.length });
    } catch (err) {
      next(err);
    }
  }

  // GET /api/tarif/:id
  static async getById(req, res, next) {
    try {
      const { id } = req.params;
      const [rows] = await pool.execute(
        `SELECT t.id, t.jenis_kendaraan_id, j.nama_jenis, t.area_parkir_id, a.nama_area, t.tarif_per_jam, t.tarif_per_hari
         FROM tarif_parkir t
         LEFT JOIN jenis_kendaraan j ON t.jenis_kendaraan_id = j.id
         LEFT JOIN area_parkir a ON t.area_parkir_id = a.id
         WHERE t.id = ?`,
        [id]
      );
      if (!rows[0]) return res.status(404).json({ success: false, message: 'Tarif tidak ditemukan' });
      res.status(200).json({ success: true, data: rows[0] });
    } catch (err) {
      next(err);
    }
  }

  // POST /api/tarif
  static async create(req, res, next) {
    try {
      let { jenisKendaraanId, areaParkirId, tarifPerJam, tarifPerHari } = req.body;
      console.log('📝 CREATE TARIF - Body:', req.body);
      
      // Jika jenisKendaraanId adalah text/nama, cari ID dari database
      if (isNaN(jenisKendaraanId)) {
        const [result] = await pool.execute('SELECT id FROM jenis_kendaraan WHERE nama_jenis = ?', [jenisKendaraanId]);
        if (result.length > 0) {
          jenisKendaraanId = result[0].id;
          console.log('✅ Found jenis_kendaraan by name, ID:', jenisKendaraanId);
        } else {
          // Jika belum ada, otomatis buat jenis_kendaraan baru
          const nama = String(jenisKendaraanId).trim();
          const [insertRes] = await pool.execute('INSERT INTO jenis_kendaraan (nama_jenis) VALUES (?)', [nama]);
          jenisKendaraanId = insertRes.insertId;
          console.log('🆕 Created new jenis_kendaraan:', nama, 'ID:', jenisKendaraanId);
        }
      }
      
      jenisKendaraanId = parseInt(jenisKendaraanId);
      tarifPerJam = Number(tarifPerJam);
      
      console.log('   - jenisKendaraanId (final):', jenisKendaraanId);
      console.log('   - tarifPerJam (final):', tarifPerJam);
      
      if (!jenisKendaraanId || isNaN(tarifPerJam) || tarifPerJam <= 0) {
        console.log('❌ VALIDATION FAILED');
        return res.status(400).json({ success: false, message: 'Jenis Kendaraan dan Tarif Per Jam harus valid' });
      }
      
      const area = areaParkirId || 1;
      const [insertResult] = await pool.execute(
        'INSERT INTO tarif_parkir (jenis_kendaraan_id, area_parkir_id, tarif_per_jam, tarif_per_hari) VALUES (?, ?, ?, ?)',
        [jenisKendaraanId, area, tarifPerJam, tarifPerHari || null]
      );
      console.log('✅ TARIF CREATED - ID:', insertResult.insertId);
      res.status(201).json({ success: true, message: 'Tarif berhasil dibuat', id: insertResult.insertId });
    } catch (err) {
      console.log('❌ ERROR:', err.message);
      if (err && err.code === 'ER_DUP_ENTRY') {
        return res.status(409).json({ success: false, message: 'Tarif untuk kombinasi jenis kendaraan dan area sudah ada' });
      }
      next(err);
    }
  }

  // PUT /api/tarif/:id
  static async update(req, res, next) {
    try {
      const { id } = req.params;
      const { tarifPerJam, tarifPerHari } = req.body;
      const [existing] = await pool.execute('SELECT id FROM tarif_parkir WHERE id = ?', [id]);
      if (!existing[0]) return res.status(404).json({ success: false, message: 'Tarif tidak ditemukan' });
      await pool.execute('UPDATE tarif_parkir SET tarif_per_jam = ?, tarif_per_hari = ? WHERE id = ?', [tarifPerJam, tarifPerHari || null, id]);
      res.status(200).json({ success: true, message: 'Tarif berhasil diupdate' });
    } catch (err) {
      next(err);
    }
  }

  // DELETE /api/tarif/:id
  static async delete(req, res, next) {
    try {
      const { id } = req.params;
      const [existing] = await pool.execute('SELECT id FROM tarif_parkir WHERE id = ?', [id]);
      if (!existing[0]) return res.status(404).json({ success: false, message: 'Tarif tidak ditemukan' });
      await pool.execute('DELETE FROM tarif_parkir WHERE id = ?', [id]);
      res.status(200).json({ success: true, message: 'Tarif berhasil dihapus' });
    } catch (err) {
      next(err);
    }
  }
}

module.exports = TarifController;
