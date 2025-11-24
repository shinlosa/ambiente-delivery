const ClienteDAO = require('../models/ClienteDAO');

/**
 * ClienteService - Camada de Lógica de Negócio para Clientes
 * Responsável por validações e regras de negócio
 */
class ClienteService {
  
  /**
   * Listar todos os clientes
   * @returns {Promise<Array>} Lista de clientes
   */
  async listarTodos() {
    return await ClienteDAO.findAll();
  }

  /**
   * Buscar cliente por ID
   * @param {number} id - ID do cliente
   * @returns {Promise<Object>} Dados do cliente
   * @throws {Error} Se cliente não encontrado
   */
  async buscarPorId(id) {
    const cliente = await ClienteDAO.findById(id);
    
    if (!cliente) {
      throw new Error('Cliente não encontrado');
    }
    
    return cliente;
  }

  /**
   * Buscar cliente por ID do usuário
   * @param {number} usuarioId - ID do usuário
   * @returns {Promise<Object>} Dados do cliente
   * @throws {Error} Se cliente não encontrado
   */
  async buscarPorUsuarioId(usuarioId) {
    const cliente = await ClienteDAO.findByUsuarioId(usuarioId);
    
    if (!cliente) {
      throw new Error('Cliente não encontrado');
    }
    
    return cliente;
  }

  /**
   * Criar novo cliente
   * @param {Object} dados - {nome, telefone, endereco}
   * @returns {Promise<Object>} Cliente criado com ID
   * @throws {Error} Se validação falhar
   */
  async criar(dados) {
    // Validações
    this.validarDadosCliente(dados);

    // Verificar se telefone já existe
    const clienteExistente = await ClienteDAO.findByTelefone(dados.telefone);
    if (clienteExistente) {
      throw new Error('Telefone já cadastrado');
    }

    const id = await ClienteDAO.create(dados);
    
    return {
      id,
      ...dados
    };
  }

  /**
   * Atualizar cliente existente
   * @param {number} id - ID do cliente
   * @param {Object} dados - Dados atualizados
   * @returns {Promise<Object>} Cliente atualizado
   * @throws {Error} Se cliente não encontrado ou validação falhar
   */
  async atualizar(id, dados) {
    // Verificar se cliente existe
    await this.buscarPorId(id);

    // Validações
    this.validarDadosCliente(dados);

    // Verificar se novo telefone já existe em outro cliente
    if (dados.telefone) {
      const clienteComTelefone = await ClienteDAO.findByTelefone(dados.telefone);
      if (clienteComTelefone && clienteComTelefone.id !== id) {
        throw new Error('Telefone já cadastrado em outro cliente');
      }
    }

    const sucesso = await ClienteDAO.update(id, dados);
    
    if (!sucesso) {
      throw new Error('Falha ao atualizar cliente');
    }

    return {
      id,
      ...dados
    };
  }

  /**
   * Deletar cliente
   * @param {number} id - ID do cliente
   * @returns {Promise<boolean>} true se deletado
   * @throws {Error} Se cliente não encontrado
   */
  async deletar(id) {
    // Verificar se cliente existe
    await this.buscarPorId(id);

    const sucesso = await ClienteDAO.delete(id);
    
    if (!sucesso) {
      throw new Error('Falha ao deletar cliente');
    }

    return true;
  }

  /**
   * Obter estatísticas de clientes
   * @returns {Promise<Object>} Estatísticas
   */
  async obterEstatisticas() {
    const total = await ClienteDAO.count();
    
    return {
      total_clientes: total
    };
  }

  /**
   * Validar dados do cliente
   * @param {Object} dados - Dados a validar
   * @throws {Error} Se dados inválidos
   */
  validarDadosCliente(dados) {
    if (!dados.nome || dados.nome.trim().length < 3) {
      throw new Error('Nome deve ter no mínimo 3 caracteres');
    }

    if (!dados.telefone || !this.validarTelefone(dados.telefone)) {
      throw new Error('Telefone inválido');
    }

    if (!dados.endereco || dados.endereco.trim().length < 10) {
      throw new Error('Endereço deve ter no mínimo 10 caracteres');
    }
  }

  /**
   * Validar formato de telefone
   * @param {string} telefone - Telefone a validar
   * @returns {boolean} true se válido
   */
  validarTelefone(telefone) {
    // Aceita formatos: (85) 98888-8888, 85988888888, etc
    const regex = /^\(?[0-9]{2}\)?[\s-]?[0-9]{4,5}[\s-]?[0-9]{4}$/;
    return regex.test(telefone);
  }
}

module.exports = new ClienteService();
