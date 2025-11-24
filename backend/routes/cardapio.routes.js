const express = require('express');
const router = express.Router();
const cardapioController = require('../controllers/cardapio.controller');

// GET /api/cardapio - Listar cardápio (público)
router.get('/', cardapioController.getCardapio);

// GET /api/cardapio/categorias - Listar categorias (público)
router.get('/categorias', cardapioController.getCategorias);

// GET /api/cardapio/:id - Buscar item por ID (público)
router.get('/:id', cardapioController.getItemById);

module.exports = router;
