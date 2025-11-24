const db = require('../config/database');

/**
 * RestauranteDAO - Data Access Object para Restaurante
 * Responsável por operações de banco de dados relacionadas ao restaurante
 */
class RestauranteDAO {
  
  /**
   * Buscar informações do restaurante
   * @returns {Promise<Object>} Dados do restaurante
   */
  async find() {
    const [rows] = await db.query('SELECT * FROM restaurante LIMIT 1');
    return rows[0] || null;
  }

  /**
   * Atualizar informações do restaurante
   * @param {Object} restaurante - {nome, tipo_cozinha, telefone, endereco, horario_funcionamento}
   * @returns {Promise<boolean>} true se atualizado
   */
  async update(restaurante) {
    const { nome, tipo_cozinha, telefone, endereco, horario_funcionamento } = restaurante;
    
    const [result] = await db.query(
      `UPDATE restaurante 
       SET nome = ?, tipo_cozinha = ?, telefone = ?, 
           endereco = ?, horario_funcionamento = ?
       WHERE id = 1`,
      [nome, tipo_cozinha, telefone, endereco, horario_funcionamento]
    );
    
    return result.affectedRows > 0;
  }

  /**
   * Verificar se restaurante existe
   * @returns {Promise<boolean>} true se existe
   */
  async exists() {
    const [rows] = await db.query('SELECT COUNT(*) as total FROM restaurante');
    return rows[0].total > 0;
  }
}

module.exports = new RestauranteDAO();
