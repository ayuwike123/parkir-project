const express = require('express');
const router = express.Router();
const TarifController = require('../controllers/TarifController');
const { verifyToken, requireRole } = require('../middleware/authMiddleware');

// GET tarif bisa diakses publik (development)
router.get('/', TarifController.getAll);

// Operasi CRUD hanya untuk role 'admin'
router.get('/:id', verifyToken, requireRole('admin'), TarifController.getById);
router.post('/', verifyToken, requireRole('admin'), TarifController.create);
router.put('/:id', verifyToken, requireRole('admin'), TarifController.update);
router.delete('/:id', verifyToken, requireRole('admin'), TarifController.delete);

module.exports = router;
