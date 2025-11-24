const db = require('../config/database');

/**
 * CardapioDAO - Data Access Object para Cardápio
 * Responsável por todas as operações de banco de dados relacionadas ao cardápio
 */
class CardapioDAO {
  
  /**
   * Buscar todos os itens do cardápio
   * @returns {Promise<Array>} Lista de itens
   */
  async findAll() {
    const [rows] = await db.query(`
      SELECT * FROM cardapio 
      WHERE ativo = 1
      ORDER BY categoria, nome
    `);
    return rows;
  }

  /**
   * Buscar item por ID
   * @param {number} id - ID do item
   * @returns {Promise<Object|null>} Item do cardápio ou null
   */
  async findById(id) {
    const [rows] = await db.query('SELECT * FROM cardapio WHERE id = ?', [id]);
    return rows[0] || null;
  }

  /**
   * Buscar itens por categoria
   * @param {string} categoria - Categoria do item
   * @returns {Promise<Array>} Lista de itens da categoria
   */
  async findByCategoria(categoria) {
    const [rows] = await db.query(`
      SELECT * FROM cardapio 
      WHERE categoria = ? AND ativo = 1
      ORDER BY nome
    `, [categoria]);
    return rows;
  }

  /**
   * Buscar itens disponíveis
   * @returns {Promise<Array>} Lista de itens disponíveis
   */
  async findDisponiveis() {
    const [rows] = await db.query(`
      SELECT * FROM cardapio 
      WHERE ativo = 1
      ORDER BY categoria, nome
    `);
    return rows;
  }

  /**
   * Buscar todas as categorias únicas
   * @returns {Promise<Array>} Lista de categorias
   */
  async findCategorias() {
    const [rows] = await db.query(`
      SELECT DISTINCT categoria 
      FROM cardapio 
      ORDER BY categoria
    `);
    return rows.map(row => row.categoria);
  }

  /**
   * Criar novo item no cardápio
   * @param {Object} item - {nome, descricao, preco, categoria, imagem, ativo}
   * @returns {Promise<number>} ID do item criado
   */
  async create(item) {
    const { nome, descricao, preco, categoria, imagem, ativo } = item;
    const [result] = await db.query(
      `INSERT INTO cardapio (nome, descricao, preco, categoria, imagem, ativo) 
       VALUES (?, ?, ?, ?, ?, ?)`,
      [nome, descricao, preco, categoria, imagem || null, ativo !== false ? 1 : 0]
    );
    return result.insertId;
  }

  /**
   * Atualizar item do cardápio
   * @param {number} id - ID do item
   * @param {Object} item - Dados atualizados
   * @returns {Promise<boolean>} true se atualizado
   */
  async update(id, item) {
    const { nome, descricao, preco, categoria, imagem, ativo } = item;
    const [result] = await db.query(
      `UPDATE cardapio 
       SET nome = ?, descricao = ?, preco = ?, categoria = ?, 
           imagem = ?, ativo = ?
       WHERE id = ?`,
      [nome, descricao, preco, categoria, imagem, ativo ? 1 : 0, id]
    );
    return result.affectedRows > 0;
  }

  /**
   * Alterar disponibilidade do item
   * @param {number} id - ID do item
   * @param {boolean} ativo - Nova disponibilidade
   * @returns {Promise<boolean>} true se atualizado
   */
  async updateDisponibilidade(id, ativo) {
    const [result] = await db.query(
      'UPDATE cardapio SET ativo = ? WHERE id = ?',
      [ativo ? 1 : 0, id]
    );
    return result.affectedRows > 0;
  }

  /**
   * Deletar item do cardápio
   * @param {number} id - ID do item
   * @returns {Promise<boolean>} true se deletado
   */
  async delete(id) {
    const [result] = await db.query('DELETE FROM cardapio WHERE id = ?', [id]);
    return result.affectedRows > 0;
  }

  /**
   * Contar total de itens
   * @returns {Promise<number>} Total de itens
   */
  async count() {
    const [rows] = await db.query('SELECT COUNT(*) as total FROM cardapio');
    return rows[0].total;
  }

  /**
   * Contar itens disponíveis
   * @returns {Promise<number>} Total de itens disponíveis
   */
  async countDisponiveis() {
    const [rows] = await db.query(
      'SELECT COUNT(*) as total FROM cardapio WHERE ativo = 1'
    );
    return rows[0].total;
  }
}

module.exports = new CardapioDAO();
