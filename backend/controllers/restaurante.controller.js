const RestauranteService = require('../services/RestauranteService');

/**
 * RestauranteController - Camada de Controle HTTP
 * Responsável por receber requisições e retornar respostas HTTP
 */

// ============================================
// BUSCAR INFORMAÇÕES DO RESTAURANTE
// ============================================
exports.getRestaurante = async (req, res) => {
  try {
    const restaurante = await RestauranteService.buscar();
    res.json(restaurante);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// ============================================
// ATUALIZAR INFORMAÇÕES DO RESTAURANTE (Admin)
// ============================================
exports.updateRestaurante = async (req, res) => {
  try {
    const restaurante = await RestauranteService.atualizar(req.body);
    res.json(restaurante);
  } catch (error) {
    const status = error.message.includes('inválido') || error.message.includes('obrigatório') ? 400 : 500;
    res.status(status).json({ error: error.message });
  }
};
