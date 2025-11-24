const db = require('../config/database');

/**
 * UsuarioDAO - Data Access Object para Usuários (Autenticação)
 * Responsável por operações de banco de dados relacionadas a usuários
 */
class UsuarioDAO {
  
  /**
   * Buscar usuário por email
   * @param {string} email - Email do usuário
   * @returns {Promise<Object|null>} Dados do usuário ou null
   */
  async findByEmail(email) {
    const [rows] = await db.query(
      'SELECT * FROM usuarios WHERE email = ?',
      [email]
    );
    return rows[0] || null;
  }

  /**
   * Buscar usuário por ID
   * @param {number} id - ID do usuário
   * @returns {Promise<Object|null>} Dados do usuário ou null
   */
  async findById(id) {
    const [rows] = await db.query(
      'SELECT id, email, nome, tipo FROM usuarios WHERE id = ?',
      [id]
    );
    return rows[0] || null;
  }

  /**
   * Criar novo usuário
   * @param {Object} usuario - {email, senha_hash, nome, tipo}
   * @returns {Promise<number>} ID do usuário criado
   */
  async create(usuario) {
    const { email, senha_hash, nome, tipo } = usuario;
    const [result] = await db.query(
      'INSERT INTO usuarios (email, senha, nome, tipo) VALUES (?, ?, ?, ?)',
      [email, senha_hash, nome, tipo || 'cliente']
    );
    return result.insertId;
  }

  /**
   * Atualizar senha do usuário
   * @param {number} id - ID do usuário
   * @param {string} senha_hash - Nova senha hash
   * @returns {Promise<boolean>} true se atualizado
   */
  async updateSenha(id, senha_hash) {
    const [result] = await db.query(
      'UPDATE usuarios SET senha = ? WHERE id = ?',
      [senha_hash, id]
    );
    return result.affectedRows > 0;
  }

  /**
   * Verificar se email já está cadastrado
   * @param {string} email - Email a verificar
   * @returns {Promise<boolean>} true se email existe
   */
  async emailExists(email) {
    const [rows] = await db.query(
      'SELECT COUNT(*) as total FROM usuarios WHERE email = ?',
      [email]
    );
    return rows[0].total > 0;
  }

  /**
   * Listar todos os usuários (sem senha)
   * @returns {Promise<Array>} Lista de usuários
   */
  async findAll() {
    const [rows] = await db.query(
      'SELECT id, email, nome, tipo, criado_em FROM usuarios ORDER BY nome'
    );
    return rows;
  }
}

module.exports = new UsuarioDAO();
