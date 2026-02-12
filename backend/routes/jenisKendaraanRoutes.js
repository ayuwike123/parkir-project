const express = require('express');
const router = express.Router();
const pool = require('../config/database');

// GET all jenis kendaraan (public)
router.get('/', async (req, res) => {
  try {
    const [rows] = await pool.execute('SELECT id, nama_jenis FROM jenis_kendaraan ORDER BY nama_jenis');
    res.status(200).json({ success: true, data: rows });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Gagal mengambil data jenis kendaraan' });
  }
});

module.exports = router;
