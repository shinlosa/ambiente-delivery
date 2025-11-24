const express = require('express');
const router = express.Router();
const clientesController = require('../controllers/clientes.controller');
const { authenticateToken, requireAdmin } = require('../middleware/auth.middleware');

// GET /api/clientes - Listar todos (Admin)
router.get('/', authenticateToken, requireAdmin, clientesController.getAllClientes);

// GET /api/clientes/:id - Buscar por ID
router.get('/:id', authenticateToken, clientesController.getClienteById);

// POST /api/clientes - Criar novo cliente
router.post('/', clientesController.createCliente);

// PUT /api/clientes/:id - Atualizar cliente
router.put('/:id', authenticateToken, clientesController.updateCliente);

module.exports = router;
