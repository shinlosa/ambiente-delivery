const db = require('../config/database');

/**
 * ClienteDAO - Data Access Object para Clientes
 * Responsável por todas as operações de banco de dados relacionadas a clientes
 */
class ClienteDAO {
  
  /**
   * Buscar todos os clientes
   * @returns {Promise<Array>} Lista de clientes
   */
  async findAll() {
    const [rows] = await db.query(`
      SELECT 
        c.id,
        c.usuario_id,
        c.nome,
        c.telefone,
        c.endereco,
        u.email,
        c.created_at
      FROM clientes c
      LEFT JOIN usuarios u ON c.usuario_id = u.id
      ORDER BY c.nome
    `);
    return rows;
  }

  /**
   * Buscar cliente por ID
   * @param {number} id - ID do cliente
   * @returns {Promise<Object|null>} Dados do cliente ou null
   */
  async findById(id) {
    const [rows] = await db.query('SELECT * FROM clientes WHERE id = ?', [id]);
    return rows[0] || null;
  }

  /**
   * Buscar cliente por ID do usuário
   * @param {number} usuarioId - ID do usuário
   * @returns {Promise<Object|null>} Dados do cliente ou null
   */
  async findByUsuarioId(usuarioId) {
    const [rows] = await db.query('SELECT * FROM clientes WHERE usuario_id = ?', [usuarioId]);
    return rows[0] || null;
  }

  /**
   * Buscar cliente por telefone
   * @param {string} telefone - Telefone do cliente
   * @returns {Promise<Object|null>} Dados do cliente ou null
   */
  async findByTelefone(telefone) {
    const [rows] = await db.query('SELECT * FROM clientes WHERE telefone = ?', [telefone]);
    return rows[0] || null;
  }

  /**
   * Criar novo cliente
   * @param {Object} cliente - Dados do cliente {usuario_id, nome, email, telefone, endereco}
   * @returns {Promise<number>} ID do cliente criado
   */
  async create(cliente) {
    const { usuario_id, nome, email, telefone, endereco } = cliente;
    const [result] = await db.query(
      'INSERT INTO clientes (usuario_id, nome, email, telefone, endereco) VALUES (?, ?, ?, ?, ?)',
      [usuario_id || null, nome, email, telefone, endereco]
    );
    return result.insertId;
  }

  /**
   * Atualizar cliente existente
   * @param {number} id - ID do cliente
   * @param {Object} cliente - Dados atualizados
   * @returns {Promise<boolean>} true se atualizado com sucesso
   */
  async update(id, cliente) {
    const { nome, telefone, endereco } = cliente;
    const [result] = await db.query(
      'UPDATE clientes SET nome = ?, telefone = ?, endereco = ? WHERE id = ?',
      [nome, telefone, endereco, id]
    );
    return result.affectedRows > 0;
  }

  /**
   * Deletar cliente
   * @param {number} id - ID do cliente
   * @returns {Promise<boolean>} true se deletado com sucesso
   */
  async delete(id) {
    const [result] = await db.query('DELETE FROM clientes WHERE id = ?', [id]);
    return result.affectedRows > 0;
  }

  /**
   * Contar total de clientes
   * @returns {Promise<number>} Número total de clientes
   */
  async count() {
    const [rows] = await db.query('SELECT COUNT(*) as total FROM clientes');
    return rows[0].total;
  }
}

module.exports = new ClienteDAO();
