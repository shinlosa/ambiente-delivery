const express = require('express');
const router = express.Router();
const restauranteController = require('../controllers/restaurante.controller');

// GET /api/restaurante - Buscar dados do restaurante (público)
router.get('/', restauranteController.getRestaurante);

module.exports = router;
