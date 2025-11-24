const express = require('express');
const router = express.Router();
const authController = require('../controllers/auth.controller');
const { authenticateToken } = require('../middleware/auth.middleware');

// POST /api/auth/login
router.post('/login', authController.login);

// POST /api/auth/registro
router.post('/registro', authController.registrar);

// POST /api/auth/logout
router.post('/logout', authController.logout);

// GET /api/auth/verify - Verificar se token é válido
router.get('/verify', authenticateToken, authController.verificarAuth);

module.exports = router;
