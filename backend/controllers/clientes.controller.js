const ClienteService = require('../services/ClienteService');

/**
 * ClienteController - Camada de Controle HTTP
 * Responsável por receber requisições e retornar respostas HTTP
 */

// ============================================
// LISTAR TODOS OS CLIENTES
// ============================================
exports.getAllClientes = async (req, res) => {
  try {
    const clientes = await ClienteService.listarTodos();
    res.json(clientes);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// ============================================
// BUSCAR CLIENTE POR ID
// ============================================
exports.getClienteById = async (req, res) => {
  try {
    const { id } = req.params;
    const cliente = await ClienteService.buscarPorId(parseInt(id));
    res.json(cliente);
  } catch (error) {
    const status = error.message === 'Cliente não encontrado' ? 404 : 500;
    res.status(status).json({ error: error.message });
  }
};

// ============================================
// CRIAR NOVO CLIENTE
// ============================================
exports.createCliente = async (req, res) => {
  try {
    const cliente = await ClienteService.criar(req.body);
    res.status(201).json(cliente);
  } catch (error) {
    const status = error.message.includes('já cadastrado') || error.message.includes('inválido') ? 400 : 500;
    res.status(status).json({ error: error.message });
  }
};

// ============================================
// ATUALIZAR CLIENTE
// ============================================
exports.updateCliente = async (req, res) => {
  try {
    const { id } = req.params;
    const cliente = await ClienteService.atualizar(parseInt(id), req.body);
    res.json(cliente);
  } catch (error) {
    const status = error.message === 'Cliente não encontrado' ? 404 : 
                   error.message.includes('já cadastrado') || error.message.includes('inválido') ? 400 : 500;
    res.status(status).json({ error: error.message });
  }
};

// ============================================
// DELETAR CLIENTE
// ============================================
exports.deleteCliente = async (req, res) => {
  try {
    const { id } = req.params;
    await ClienteService.deletar(parseInt(id));
    res.json({ message: 'Cliente deletado com sucesso' });
  } catch (error) {
    const status = error.message === 'Cliente não encontrado' ? 404 : 500;
    res.status(status).json({ error: error.message });
  }
};
