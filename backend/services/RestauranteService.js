const RestauranteDAO = require('../models/RestauranteDAO');

/**
 * RestauranteService - Camada de Lógica de Negócio para Restaurante
 * Responsável por validações e regras de negócio
 */
class RestauranteService {
  
  /**
   * Buscar informações do restaurante
   * @returns {Promise<Object>} Dados do restaurante
   */
  async buscar() {
    const restaurante = await RestauranteDAO.find();
    
    if (!restaurante) {
      // Retornar dados padrão se não existir
      return {
        id: 1,
        nome: 'Ambiente Delivery',
        tipo_cozinha: 'Variada',
        telefone: '(85) 3333-3333',
        endereco: 'Fortaleza, CE',
        horario_funcionamento: 'Seg-Dom: 10:00-22:00'
      };
    }
    
    return restaurante;
  }

  /**
   * Atualizar informações do restaurante
   * @param {Object} dados - {nome, tipo_cozinha, telefone, endereco, horario_funcionamento}
   * @returns {Promise<Object>} Restaurante atualizado
   * @throws {Error} Se validação falhar
   */
  async atualizar(dados) {
    // Validações
    this.validarDadosRestaurante(dados);

    const sucesso = await RestauranteDAO.update(dados);
    
    if (!sucesso) {
      throw new Error('Falha ao atualizar restaurante');
    }

    return {
      id: 1,
      ...dados
    };
  }

  /**
   * Validar dados do restaurante
   * @param {Object} dados - Dados a validar
   * @throws {Error} Se dados inválidos
   */
  validarDadosRestaurante(dados) {
    if (!dados.nome || dados.nome.trim().length < 3) {
      throw new Error('Nome deve ter no mínimo 3 caracteres');
    }

    if (!dados.tipo_cozinha || dados.tipo_cozinha.trim().length < 3) {
      throw new Error('Tipo de cozinha é obrigatório');
    }

    if (!dados.telefone || !this.validarTelefone(dados.telefone)) {
      throw new Error('Telefone inválido');
    }

    if (!dados.endereco || dados.endereco.trim().length < 10) {
      throw new Error('Endereço deve ter no mínimo 10 caracteres');
    }

    if (!dados.horario_funcionamento || dados.horario_funcionamento.trim().length < 5) {
      throw new Error('Horário de funcionamento é obrigatório');
    }
  }

  /**
   * Validar formato de telefone
   * @param {string} telefone - Telefone a validar
   * @returns {boolean} true se válido
   */
  validarTelefone(telefone) {
    const regex = /^\(?[0-9]{2}\)?[\s-]?[0-9]{4,5}[\s-]?[0-9]{4}$/;
    return regex.test(telefone);
  }
}

module.exports = new RestauranteService();
