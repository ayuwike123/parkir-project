const pool = require('../config/database');

/**
 * AREA PARKIR MODEL
 * Menangani semua query terkait area parkir
 */
class AreaParkirModel {
  // Cari area berdasarkan ID
  static async findById(id) {
    const [rows] = await pool.execute(
      'SELECT * FROM area_parkir WHERE id = ?',
      [id]
    );
    return rows[0];
  }

  // Ambil semua area parkir
  static async findAll() {
    const [rows] = await pool.execute(
      'SELECT * FROM area_parkir ORDER BY nama_area ASC'
    );
    return rows;
  }

  // Tambah area parkir baru
  static async create(data) {
    const { namaArea, lokasi, kapasitas, hargaPerJam, deskripsi } = data;
    const [result] = await pool.execute(
      'INSERT INTO area_parkir (nama_area, lokasi, kapasitas, harga_per_jam, deskripsi) VALUES (?, ?, ?, ?, ?)',
      [namaArea, lokasi, kapasitas, hargaPerJam, deskripsi]
    );
    return result.insertId;
  }

  // Update area parkir
  static async update(id, data) {
    const { namaArea, lokasi, kapasitas, hargaPerJam, deskripsi } = data;
    await pool.execute(
      'UPDATE area_parkir SET nama_area = ?, lokasi = ?, kapasitas = ?, harga_per_jam = ?, deskripsi = ? WHERE id = ?',
      [namaArea, lokasi, kapasitas, hargaPerJam, deskripsi, id]
    );
  }

  // Hapus area parkir
  static async delete(id) {
    await pool.execute('DELETE FROM area_parkir WHERE id = ?', [id]);
  }

  // Hitung kendaraan yang sedang parkir di area
  static async hitungKendaraanAktif(areaId) {
    const [rows] = await pool.execute(
      'SELECT COUNT(*) as jumlah FROM transaksi_parkir WHERE area_parkir_id = ? AND status = "parkir"',
      [areaId]
    );
    return rows[0].jumlah;
  }

  // Dapatkan tarif parkir berdasarkan jenis kendaraan dan area
  static async getTarifByVehicleAndArea(jenisKendaraanId, areaId) {
    const [rows] = await pool.execute(
      'SELECT tarif_per_jam FROM tarif_parkir WHERE jenis_kendaraan_id = ? AND area_parkir_id = ?',
      [jenisKendaraanId, areaId]
    );
    // If there's a specific tarif set for this jenis+area, return it
    if (rows[0] && rows[0].tarif_per_jam != null) return rows[0].tarif_per_jam;

    // Otherwise fallback to the area's default harga_per_jam (if present)
    const [areaRows] = await pool.execute('SELECT harga_per_jam FROM area_parkir WHERE id = ?', [areaId]);
    if (areaRows[0] && areaRows[0].harga_per_jam != null) return areaRows[0].harga_per_jam;

    // If neither exists, return null indicating tarif truly not set
    return null;
  }

  // Dapatkan semua jenis kendaraan yang didukung oleh area parkir
  static async getJenisKendaraanByArea(areaId) {
    const [rows] = await pool.execute(
      `SELECT DISTINCT j.id, j.nama_jenis, tp.tarif_per_jam, tp.tarif_per_hari
       FROM jenis_kendaraan j
       INNER JOIN tarif_parkir tp ON j.id = tp.jenis_kendaraan_id
       WHERE tp.area_parkir_id = ?
       ORDER BY j.nama_jenis ASC`,
      [areaId]
    );
    return rows;
  }

  // Tambah tarif parkir untuk jenis kendaraan di area tertentu
  static async addTarif(jenisKendaraanId, areaId, tarifPerJam, tarifPerHari = null) {
    const [result] = await pool.execute(
      `INSERT INTO tarif_parkir (jenis_kendaraan_id, area_parkir_id, tarif_per_jam, tarif_per_hari) 
       VALUES (?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE tarif_per_jam = ?, tarif_per_hari = ?`,
      [jenisKendaraanId, areaId, tarifPerJam, tarifPerHari, tarifPerJam, tarifPerHari]
    );
    return result.insertId || result.affectedRows;
  }

  // Hapus semua tarif untuk area tertentu
  static async deleteTarifByArea(areaId) {
    await pool.execute(
      'DELETE FROM tarif_parkir WHERE area_parkir_id = ?',
      [areaId]
    );
  }

  // Dapatkan semua jenis kendaraan
  static async getAllJenisKendaraan() {
    const [rows] = await pool.execute(
      'SELECT * FROM jenis_kendaraan ORDER BY nama_jenis ASC'
    );
    return rows;
  }
}

module.exports = AreaParkirModel;
