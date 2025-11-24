const CardapioDAO = require('../models/CardapioDAO');

/**
 * CardapioService - Camada de Lógica de Negócio para Cardápio
 * Responsável por validações e regras de negócio
 */
class CardapioService {
  
  /**
   * Listar todos os itens do cardápio
   * @param {Object} filtros - {categoria?, disponiveis?}
   * @returns {Promise<Array>} Lista de itens
   */
  async listarTodos(filtros = {}) {
    if (filtros.categoria) {
      return await CardapioDAO.findByCategoria(filtros.categoria);
    }
    
    if (filtros.disponiveis) {
      return await CardapioDAO.findDisponiveis();
    }
    
    return await CardapioDAO.findAll();
  }

  /**
   * Buscar item por ID
   * @param {number} id - ID do item
   * @returns {Promise<Object>} Dados do item
   * @throws {Error} Se item não encontrado
   */
  async buscarPorId(id) {
    const item = await CardapioDAO.findById(id);
    
    if (!item) {
      throw new Error('Item não encontrado no cardápio');
    }
    
    return item;
  }

  /**
   * Listar categorias disponíveis
   * @returns {Promise<Array>} Lista de categorias
   */
  async listarCategorias() {
    return await CardapioDAO.findCategorias();
  }

  /**
   * Criar novo item no cardápio
   * @param {Object} dados - {nome, descricao, preco, categoria, imagem, disponivel}
   * @returns {Promise<Object>} Item criado
   * @throws {Error} Se validação falhar
   */
  async criar(dados) {
    // Validações
    this.validarDadosItem(dados);

    const id = await CardapioDAO.create(dados);
    
    return {
      id,
      ...dados
    };
  }

  /**
   * Atualizar item do cardápio
   * @param {number} id - ID do item
   * @param {Object} dados - Dados atualizados
   * @returns {Promise<Object>} Item atualizado
   * @throws {Error} Se item não encontrado ou validação falhar
   */
  async atualizar(id, dados) {
    // Verificar se item existe
    await this.buscarPorId(id);

    // Validações
    this.validarDadosItem(dados);

    const sucesso = await CardapioDAO.update(id, dados);
    
    if (!sucesso) {
      throw new Error('Falha ao atualizar item');
    }

    return {
      id,
      ...dados
    };
  }

  /**
   * Alterar disponibilidade do item
   * @param {number} id - ID do item
   * @param {boolean} disponivel - Nova disponibilidade
   * @returns {Promise<Object>} Item atualizado
   */
  async alterarDisponibilidade(id, disponivel) {
    // Verificar se item existe
    await this.buscarPorId(id);

    const sucesso = await CardapioDAO.updateDisponibilidade(id, disponivel);
    
    if (!sucesso) {
      throw new Error('Falha ao atualizar disponibilidade');
    }

    return {
      id,
      disponivel
    };
  }

  /**
   * Deletar item do cardápio
   * @param {number} id - ID do item
   * @returns {Promise<boolean>} true se deletado
   */
  async deletar(id) {
    // Verificar se item existe
    await this.buscarPorId(id);

    const sucesso = await CardapioDAO.delete(id);
    
    if (!sucesso) {
      throw new Error('Falha ao deletar item');
    }

    return true;
  }

  /**
   * Obter estatísticas do cardápio
   * @returns {Promise<Object>} Estatísticas
   */
  async obterEstatisticas() {
    const total = await CardapioDAO.count();
    const disponiveis = await CardapioDAO.countDisponiveis();
    const categorias = await CardapioDAO.findCategorias();
    
    return {
      total_itens: total,
      itens_disponiveis: disponiveis,
      itens_indisponiveis: total - disponiveis,
      total_categorias: categorias.length,
      categorias: categorias
    };
  }

  /**
   * Validar dados do item
   * @param {Object} dados - Dados a validar
   * @throws {Error} Se dados inválidos
   */
  validarDadosItem(dados) {
    if (!dados.nome || dados.nome.trim().length < 3) {
      throw new Error('Nome deve ter no mínimo 3 caracteres');
    }

    if (!dados.descricao || dados.descricao.trim().length < 10) {
      throw new Error('Descrição deve ter no mínimo 10 caracteres');
    }

    if (!dados.preco || dados.preco <= 0) {
      throw new Error('Preço deve ser maior que zero');
    }

    if (!dados.categoria || dados.categoria.trim().length < 3) {
      throw new Error('Categoria é obrigatória');
    }

    // Validar categorias permitidas
    const categoriasValidas = [
      'Entrada',
      'Prato Principal',
      'Sobremesa',
      'Bebida',
      'Lanche',
      'Pizza',
      'Japonês',
      'Salada'
    ];

    if (!categoriasValidas.includes(dados.categoria)) {
      throw new Error(`Categoria inválida. Valores aceitos: ${categoriasValidas.join(', ')}`);
    }
  }
}

module.exports = new CardapioService();
