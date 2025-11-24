const PedidoDAO = require('../models/PedidoDAO');
const ClienteDAO = require('../models/ClienteDAO');
const CardapioDAO = require('../models/CardapioDAO');

/**
 * PedidoService - Camada de Lógica de Negócio para Pedidos
 * Responsável por validações e regras de negócio
 */
class PedidoService {
  
  /**
   * Listar todos os pedidos
   * @returns {Promise<Array>} Lista de pedidos
   */
  async listarTodos() {
    return await PedidoDAO.findAll();
  }

  /**
   * Buscar pedido por ID
   * @param {number} id - ID do pedido
   * @returns {Promise<Object>} Dados do pedido
   * @throws {Error} Se pedido não encontrado
   */
  async buscarPorId(id) {
    const pedido = await PedidoDAO.findById(id);
    
    if (!pedido) {
      throw new Error('Pedido não encontrado');
    }
    
    return pedido;
  }

  /**
   * Listar pedidos de um cliente
   * @param {number} clienteId - ID do cliente
   * @returns {Promise<Array>} Lista de pedidos
   */
  async listarPorCliente(clienteId) {
    return await PedidoDAO.findByCliente(clienteId);
  }

  /**
   * Listar pedidos por status
   * @param {string} status - Status do pedido
   * @returns {Promise<Array>} Lista de pedidos
   */
  async listarPorStatus(status) {
    this.validarStatus(status);
    return await PedidoDAO.findByStatus(status);
  }

  /**
   * Criar novo pedido
   * @param {Object} dados - {id_cliente, id_restaurante, itens: [{id_item_cardapio, quantidade, preco}]}
   * @returns {Promise<Object>} Pedido criado
   * @throws {Error} Se validação falhar
   */
  async criar(dados) {
    // Validações
    await this.validarDadosPedido(dados);

    // Validar itens e calcular total
    const { itens, total } = await this.validarItens(dados.itens);

    const clienteId = dados.clienteId || dados.cliente_id || dados.id_cliente;

    const dadosPedido = {
      id_cliente: clienteId,
      itens: itens,
      endereco_entrega: dados.enderecoEntrega || dados.endereco_entrega || '',
      forma_pagamento: dados.formaPagamento || dados.forma_pagamento || 'dinheiro'
    };

    const pedidoId = await PedidoDAO.create(dadosPedido);

    return {
      id: pedidoId,
      id_cliente: clienteId,
      id_restaurante: 1,
      total: total,
      status: 'pendente',
      itens: itens
    };
  }

  /**
   * Atualizar status do pedido
   * @param {number} id - ID do pedido
   * @param {string} novoStatus - Novo status
   * @returns {Promise<Object>} Pedido atualizado
   * @throws {Error} Se validação falhar
   */
  async atualizarStatus(id, novoStatus) {
    // Verificar se pedido existe
    const pedido = await this.buscarPorId(id);

    // Validar status
    this.validarStatus(novoStatus);

    // Validar transição de status
    this.validarTransicaoStatus(pedido.status, novoStatus);

    const sucesso = await PedidoDAO.updateStatus(id, novoStatus);
    
    if (!sucesso) {
      throw new Error('Falha ao atualizar status do pedido');
    }

    return {
      id,
      status: novoStatus
    };
  }

  /**
   * Cancelar pedido
   * @param {number} id - ID do pedido
   * @returns {Promise<Object>} Pedido cancelado
   * @throws {Error} Se não puder ser cancelado
   */
  async cancelar(id) {
    const pedido = await this.buscarPorId(id);

    // Só pode cancelar se ainda não foi entregue
    if (pedido.status === 'entregue') {
      throw new Error('Não é possível cancelar pedido já entregue');
    }

    return await this.atualizarStatus(id, 'cancelado');
  }

  /**
   * Deletar pedido
   * @param {number} id - ID do pedido
   * @returns {Promise<boolean>} true se deletado
   */
  async deletar(id) {
    await this.buscarPorId(id);
    
    const sucesso = await PedidoDAO.delete(id);
    
    if (!sucesso) {
      throw new Error('Falha ao deletar pedido');
    }

    return true;
  }

  /**
   * Obter estatísticas de pedidos
   * @returns {Promise<Object>} Estatísticas
   */
  async obterEstatisticas() {
    const stats = await PedidoDAO.getEstatisticas();
    const countsByStatus = await PedidoDAO.countByStatus();
    
    return {
      ...stats,
      por_status: countsByStatus
    };
  }

  /**
   * Validar dados do pedido
   * @param {Object} dados - Dados a validar
   * @throws {Error} Se dados inválidos
   */
  /**
   * Validar dados do pedido
   * @param {Object} dados - Dados do pedido
   * @throws {Error} Se dados inválidos
   */
  async validarDadosPedido(dados) {
    if (!dados.cliente_id && !dados.id_cliente) {
      throw new Error('Cliente é obrigatório');
    }

    // Normalizar campo
    dados.id_cliente = dados.cliente_id || dados.id_cliente;

    // Verificar se cliente existe
    const cliente = await ClienteDAO.findById(dados.id_cliente);
    if (!cliente) {
      throw new Error('Cliente não encontrado');
    }

    if (!dados.itens || !Array.isArray(dados.itens) || dados.itens.length === 0) {
      throw new Error('Pedido deve conter pelo menos um item');
    }
  }

  /**
   * Validar itens do pedido
   * @param {Array} itens - Lista de itens
   * @returns {Promise<Object>} {itens, total}
   * @throws {Error} Se itens inválidos
   */
  async validarItens(itens) {
    let total = 0;
    const itensValidados = [];

    for (const item of itens) {
      // Normalizar campo (frontend pode enviar itemCardapioId ou id_item_cardapio)
      const itemId = item.itemCardapioId || item.id_item_cardapio;
      
      if (!itemId || !item.quantidade) {
        throw new Error('Item inválido: id_item_cardapio e quantidade são obrigatórios');
      }

      if (item.quantidade <= 0) {
        throw new Error('Quantidade deve ser maior que zero');
      }

      // Verificar se item existe no cardápio
      const itemCardapio = await CardapioDAO.findById(itemId);
      
      if (!itemCardapio) {
        throw new Error(`Item ${itemId} não encontrado no cardápio`);
      }

      if (!itemCardapio.ativo) {
        throw new Error(`Item ${itemCardapio.nome} não está disponível`);
      }

      const preco = itemCardapio.preco;
      const subtotal = preco * item.quantidade;
      total += subtotal;

      itensValidados.push({
        id_item_cardapio: itemId,
        quantidade: item.quantidade,
        preco: preco
      });
    }

    return {
      itens: itensValidados,
      total: total
    };
  }

  /**
   * Validar status
   * @param {string} status - Status a validar
   * @throws {Error} Se status inválido
   */
  validarStatus(status) {
    const statusValidos = ['pendente', 'em_preparo', 'a_caminho', 'entregue', 'cancelado'];
    
    if (!statusValidos.includes(status)) {
      throw new Error(`Status inválido. Valores aceitos: ${statusValidos.join(', ')}`);
    }
  }

  /**
   * Validar transição de status
   * @param {string} statusAtual - Status atual
   * @param {string} novoStatus - Novo status
   * @throws {Error} Se transição inválida
   */
  validarTransicaoStatus(statusAtual, novoStatus) {
    // Pedido cancelado ou entregue não pode mudar de status
    if (statusAtual === 'cancelado') {
      throw new Error('Pedido cancelado não pode ter status alterado');
    }

    if (statusAtual === 'entregue' && novoStatus !== 'entregue') {
      throw new Error('Pedido entregue não pode voltar para outro status');
    }

    // Validar sequência lógica
    const ordemStatus = {
      'pendente': 1,
      'em_preparo': 2,
      'a_caminho': 3,
      'entregue': 4,
      'cancelado': 5
    };

    if (novoStatus !== 'cancelado' && ordemStatus[novoStatus] < ordemStatus[statusAtual]) {
      throw new Error('Não é possível voltar para um status anterior');
    }
  }
}

module.exports = new PedidoService();
