const CardapioService = require('../services/CardapioService');

/**
 * CardapioController - Camada de Controle HTTP
 * Responsável por receber requisições e retornar respostas HTTP
 */

// ============================================
// LISTAR ITENS DO CARDÁPIO
// ============================================
exports.getCardapio = async (req, res) => {
  try {
    const { categoria, disponiveis } = req.query;
    
    const filtros = {};
    if (categoria) filtros.categoria = categoria;
    if (disponiveis === 'true') filtros.disponiveis = true;
    
    const itens = await CardapioService.listarTodos(filtros);
    res.json(itens);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// ============================================
// BUSCAR ITEM POR ID
// ============================================
exports.getItemById = async (req, res) => {
  try {
    const { id } = req.params;
    const item = await CardapioService.buscarPorId(parseInt(id));
    res.json(item);
  } catch (error) {
    const status = error.message.includes('não encontrado') ? 404 : 500;
    res.status(status).json({ error: error.message });
  }
};

// ============================================
// LISTAR CATEGORIAS
// ============================================
exports.getCategorias = async (req, res) => {
  try {
    const categorias = await CardapioService.listarCategorias();
    res.json(categorias);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// ============================================
// CRIAR ITEM NO CARDÁPIO (Admin)
// ============================================
exports.createItem = async (req, res) => {
  try {
    const item = await CardapioService.criar(req.body);
    res.status(201).json(item);
  } catch (error) {
    const status = error.message.includes('inválido') || error.message.includes('obrigatório') ? 400 : 500;
    res.status(status).json({ error: error.message });
  }
};

// ============================================
// ATUALIZAR ITEM DO CARDÁPIO (Admin)
// ============================================
exports.updateItem = async (req, res) => {
  try {
    const { id } = req.params;
    const item = await CardapioService.atualizar(parseInt(id), req.body);
    res.json(item);
  } catch (error) {
    const status = error.message.includes('não encontrado') ? 404 :
                   error.message.includes('inválido') || error.message.includes('obrigatório') ? 400 : 500;
    res.status(status).json({ error: error.message });
  }
};

// ============================================
// ALTERAR DISPONIBILIDADE (Admin)
// ============================================
exports.updateDisponibilidade = async (req, res) => {
  try {
    const { id } = req.params;
    const { disponivel } = req.body;
    
    const item = await CardapioService.alterarDisponibilidade(parseInt(id), disponivel);
    res.json(item);
  } catch (error) {
    const status = error.message.includes('não encontrado') ? 404 : 500;
    res.status(status).json({ error: error.message });
  }
};

// ============================================
// DELETAR ITEM (Admin)
// ============================================
exports.deleteItem = async (req, res) => {
  try {
    const { id } = req.params;
    await CardapioService.deletar(parseInt(id));
    res.json({ message: 'Item deletado com sucesso' });
  } catch (error) {
    const status = error.message.includes('não encontrado') ? 404 : 500;
    res.status(status).json({ error: error.message });
  }
};
