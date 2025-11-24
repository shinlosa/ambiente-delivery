const PedidoService = require('../services/PedidoService');

/**
 * PedidoController - Camada de Controle HTTP
 * Responsável por receber requisições e retornar respostas HTTP
 */

// ============================================
// LISTAR TODOS OS PEDIDOS
// ============================================
exports.getAllPedidos = async (req, res) => {
  try {
    const { status, clienteId } = req.query;
    
    let pedidos;
    if (status) {
      pedidos = await PedidoService.listarPorStatus(status);
    } else if (clienteId) {
      pedidos = await PedidoService.listarPorCliente(parseInt(clienteId));
    } else {
      pedidos = await PedidoService.listarTodos();
    }
    
    res.json(pedidos);
  } catch (error) {
    const statusCode = error.message.includes('inválido') ? 400 : 500;
    res.status(statusCode).json({ error: error.message });
  }
};

// ============================================
// BUSCAR PEDIDO POR ID
// ============================================
exports.getPedidoById = async (req, res) => {
  try {
    const { id } = req.params;
    const pedido = await PedidoService.buscarPorId(parseInt(id));
    res.json(pedido);
  } catch (error) {
    const status = error.message === 'Pedido não encontrado' ? 404 : 500;
    res.status(status).json({ error: error.message });
  }
};

// ============================================
// CRIAR NOVO PEDIDO
// ============================================
exports.createPedido = async (req, res) => {
  try {
    const pedido = await PedidoService.criar(req.body);
    res.status(201).json(pedido);
  } catch (error) {
    const status = error.message.includes('obrigatório') || 
                   error.message.includes('não encontrado') || 
                   error.message.includes('inválido') ||
                   error.message.includes('disponível') ? 400 : 500;
    res.status(status).json({ error: error.message });
  }
};

// ============================================
// ATUALIZAR STATUS DO PEDIDO
// ============================================
exports.updatePedidoStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    
    const pedido = await PedidoService.atualizarStatus(parseInt(id), status);
    res.json(pedido);
  } catch (error) {
    const statusCode = error.message === 'Pedido não encontrado' ? 404 :
                       error.message.includes('inválido') || 
                       error.message.includes('não é possível') ? 400 : 500;
    res.status(statusCode).json({ error: error.message });
  }
};

// ============================================
// CANCELAR PEDIDO
// ============================================
exports.cancelPedido = async (req, res) => {
  try {
    const { id } = req.params;
    const pedido = await PedidoService.cancelar(parseInt(id));
    res.json(pedido);
  } catch (error) {
    const status = error.message === 'Pedido não encontrado' ? 404 : 400;
    res.status(status).json({ error: error.message });
  }
};

// ============================================
// DELETAR PEDIDO
// ============================================
exports.deletePedido = async (req, res) => {
  try {
    const { id } = req.params;
    await PedidoService.deletar(parseInt(id));
    res.json({ message: 'Pedido deletado com sucesso' });
  } catch (error) {
    const status = error.message === 'Pedido não encontrado' ? 404 : 500;
    res.status(status).json({ error: error.message });
  }
};

// ============================================
// OBTER ESTATÍSTICAS
// ============================================
exports.getEstatisticas = async (req, res) => {
  try {
    const stats = await PedidoService.obterEstatisticas();
    res.json(stats);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
