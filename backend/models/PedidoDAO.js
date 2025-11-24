const db = require('../config/database');

/**
 * PedidoDAO - Data Access Object para Pedidos
 * Responsável por todas as operações de banco de dados relacionadas a pedidos
 */
class PedidoDAO {
  
  /**
   * Buscar todos os pedidos com informações completas
   * @returns {Promise<Array>} Lista de pedidos
   */
  async findAll() {
    // Query otimizada: busca pedidos E itens em 1 única query
    const [rows] = await db.query(`
      SELECT 
        p.id,
        p.cliente_id,
        c.nome as clienteNome,
        p.status,
        p.total,
        p.endereco_entrega as enderecoEntrega,
        p.forma_pagamento as formaPagamento,
        p.created_at as dataPedido,
        ip.id as item_id,
        ip.quantidade,
        ip.preco_unitario as preco,
        card.nome as descricao
      FROM pedidos p
      JOIN clientes c ON p.cliente_id = c.id
      LEFT JOIN itens_pedido ip ON p.id = ip.pedido_id
      LEFT JOIN cardapio card ON ip.item_cardapio_id = card.id
      ORDER BY p.created_at DESC, ip.id
    `);

    // Agrupar itens por pedido
    const pedidosMap = new Map();
    
    rows.forEach(row => {
      if (!pedidosMap.has(row.id)) {
        pedidosMap.set(row.id, {
          id: row.id,
          cliente_id: row.cliente_id,
          clienteNome: row.clienteNome,
          status: row.status,
          total: parseFloat(row.total),
          enderecoEntrega: row.enderecoEntrega,
          formaPagamento: row.formaPagamento,
          dataPedido: row.dataPedido,
          itens: []
        });
      }
      
      if (row.item_id && row.descricao) {
        pedidosMap.get(row.id).itens.push({
          id: row.item_id,
          quantidade: row.quantidade,
          preco: parseFloat(row.preco),
          descricao: row.descricao
        });
      }
    });

    return Array.from(pedidosMap.values());
  }

  /**
   * Buscar pedido por ID com itens
   * @param {number} id - ID do pedido
   * @returns {Promise<Object|null>} Pedido com itens ou null
   */
  async findById(id) {
    const [pedidos] = await db.query(`
      SELECT 
        p.id,
        p.cliente_id,
        p.status,
        p.total,
        p.endereco_entrega,
        p.forma_pagamento,
        p.created_at,
        c.nome as cliente_nome,
        c.telefone,
        c.endereco
      FROM pedidos p
      JOIN clientes c ON p.cliente_id = c.id
      WHERE p.id = ?
    `, [id]);

    if (pedidos.length === 0) return null;

    const [itens] = await db.query(`
      SELECT ip.*, card.nome as descricao 
      FROM itens_pedido ip
      LEFT JOIN cardapio card ON ip.item_cardapio_id = card.id
      WHERE ip.pedido_id = ?
    `, [id]);

    return {
      ...pedidos[0],
      itens
    };
  }

  /**
   * Buscar pedidos por cliente
   * @param {number} clienteId - ID do cliente
   * @returns {Promise<Array>} Lista de pedidos do cliente
   */
  async findByCliente(clienteId) {
    // Query otimizada: busca pedidos E itens em 1 única query
    const [rows] = await db.query(`
      SELECT 
        p.id,
        p.cliente_id,
        c.nome as clienteNome,
        p.status,
        p.total,
        p.endereco_entrega as enderecoEntrega,
        p.forma_pagamento as formaPagamento,
        p.created_at as dataPedido,
        ip.id as item_id,
        ip.quantidade,
        ip.preco_unitario as preco,
        card.nome as descricao,
        card.preco as preco_cardapio
      FROM pedidos p
      JOIN clientes c ON p.cliente_id = c.id
      LEFT JOIN itens_pedido ip ON p.id = ip.pedido_id
      LEFT JOIN cardapio card ON ip.item_cardapio_id = card.id
      WHERE p.cliente_id = ?
      ORDER BY p.created_at DESC, ip.id
    `, [clienteId]);

    // Agrupar itens por pedido
    const pedidosMap = new Map();
    
    rows.forEach(row => {
      if (!pedidosMap.has(row.id)) {
        pedidosMap.set(row.id, {
          id: row.id,
          cliente_id: row.cliente_id,
          clienteNome: row.clienteNome,
          status: row.status,
          total: parseFloat(row.total),
          enderecoEntrega: row.enderecoEntrega,
          formaPagamento: row.formaPagamento,
          dataPedido: row.dataPedido,
          itens: []
        });
      }
      
      if (row.item_id && row.descricao) {
        pedidosMap.get(row.id).itens.push({
          id: row.item_id,
          quantidade: row.quantidade,
          preco: parseFloat(row.preco),
          descricao: row.descricao
        });
      }
    });

    return Array.from(pedidosMap.values());
  }

  /**
   * Buscar pedidos por status
   * @param {string} status - Status do pedido
   * @returns {Promise<Array>} Lista de pedidos com o status
   */
  async findByStatus(status) {
    // Query otimizada: busca pedidos E itens em 1 única query
    const [rows] = await db.query(`
      SELECT 
        p.id,
        p.cliente_id,
        c.nome as clienteNome,
        p.status,
        p.total,
        p.endereco_entrega as enderecoEntrega,
        p.forma_pagamento as formaPagamento,
        p.created_at as dataPedido,
        ip.id as item_id,
        ip.quantidade,
        ip.preco_unitario as preco,
        card.nome as descricao
      FROM pedidos p
      JOIN clientes c ON p.cliente_id = c.id
      LEFT JOIN itens_pedido ip ON p.id = ip.pedido_id
      LEFT JOIN cardapio card ON ip.item_cardapio_id = card.id
      WHERE p.status = ?
      ORDER BY p.created_at DESC, ip.id
    `, [status]);

    // Agrupar itens por pedido
    const pedidosMap = new Map();
    
    rows.forEach(row => {
      if (!pedidosMap.has(row.id)) {
        pedidosMap.set(row.id, {
          id: row.id,
          cliente_id: row.cliente_id,
          clienteNome: row.clienteNome,
          status: row.status,
          total: row.total,
          enderecoEntrega: row.enderecoEntrega,
          formaPagamento: row.formaPagamento,
          dataPedido: row.dataPedido,
          itens: []
        });
      }
      
      if (row.item_id) {
        pedidosMap.get(row.id).itens.push({
          id: row.item_id,
          quantidade: row.quantidade,
          preco: row.preco,
          descricao: row.descricao
        });
      }
    });

    return Array.from(pedidosMap.values());
  }

  /**
   * Criar novo pedido com itens
   * @param {Object} pedido - {id_cliente, id_restaurante, itens: [{id_item_cardapio, quantidade, preco}]}
   * @returns {Promise<number>} ID do pedido criado
   */
  async create(pedido) {
    const connection = await db.getConnection();
    
    try {
      await connection.beginTransaction();

      // Calcular total
      const total = pedido.itens.reduce((sum, item) => sum + (item.preco * item.quantidade), 0);

      // Inserir pedido
      const [result] = await connection.query(
        'INSERT INTO pedidos (cliente_id, total, status, endereco_entrega, forma_pagamento) VALUES (?, ?, ?, ?, ?)',
        [pedido.id_cliente, total, 'pendente', pedido.endereco_entrega || '', pedido.forma_pagamento || 'dinheiro']
      );

      const pedidoId = result.insertId;

      // Inserir itens do pedido
      for (const item of pedido.itens) {
        await connection.query(
          'INSERT INTO itens_pedido (pedido_id, item_cardapio_id, quantidade, preco_unitario) VALUES (?, ?, ?, ?)',
          [pedidoId, item.id_item_cardapio, item.quantidade, item.preco]
        );
      }

      await connection.commit();
      return pedidoId;
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  }

  /**
   * Atualizar status do pedido
   * @param {number} id - ID do pedido
   * @param {string} status - Novo status
   * @returns {Promise<boolean>} true se atualizado
   */
  async updateStatus(id, status) {
    const [result] = await db.query(
      'UPDATE pedidos SET status = ? WHERE id = ?',
      [status, id]
    );
    return result.affectedRows > 0;
  }

  /**
   * Deletar pedido
   * @param {number} id - ID do pedido
   * @returns {Promise<boolean>} true se deletado
   */
  async delete(id) {
    const [result] = await db.query('DELETE FROM pedidos WHERE id = ?', [id]);
    return result.affectedRows > 0;
  }

  /**
   * Buscar estatísticas (usando view)
   * @returns {Promise<Object>} Estatísticas gerais
   */
  async getEstatisticas() {
    const [rows] = await db.query('SELECT * FROM vw_estatisticas');
    return rows[0] || {
      total_pedidos: 0,
      total_clientes: 0,
      total_itens_vendidos: 0,
      receita_total: 0,
      ticket_medio: 0
    };
  }

  /**
   * Contar pedidos por status
   * @returns {Promise<Object>} {pendente: n, em_preparo: n, ...}
   */
  async countByStatus() {
    const [rows] = await db.query(`
      SELECT status, COUNT(*) as quantidade
      FROM pedidos
      GROUP BY status
    `);
    
    const counts = {
      pendente: 0,
      em_preparo: 0,
      a_caminho: 0,
      entregue: 0,
      cancelado: 0
    };

    rows.forEach(row => {
      counts[row.status] = row.quantidade;
    });

    return counts;
  }
}

module.exports = new PedidoDAO();
