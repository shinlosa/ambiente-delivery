const express = require('express');
const router = express.Router();
const pedidosController = require('../controllers/pedidos.controller');
const { authenticateToken, requireAdmin } = require('../middleware/auth.middleware');

// POST /api/pedidos - Criar novo pedido
router.post('/', authenticateToken, pedidosController.createPedido);

// GET /api/pedidos - Listar pedidos (Admin vê todos, Cliente vê apenas seus)
router.get('/', authenticateToken, pedidosController.getAllPedidos);

// GET /api/pedidos/estatisticas - Estatísticas (Admin)
router.get('/estatisticas', authenticateToken, requireAdmin, pedidosController.getEstatisticas);

// GET /api/pedidos/:id - Buscar pedido por ID
router.get('/:id', authenticateToken, pedidosController.getPedidoById);

// PUT /api/pedidos/:id/status - Atualizar status (Admin)
router.put('/:id/status', authenticateToken, requireAdmin, pedidosController.updatePedidoStatus);

module.exports = router;
