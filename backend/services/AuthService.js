const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const UsuarioDAO = require('../models/UsuarioDAO');
const ClienteDAO = require('../models/ClienteDAO');

/**
 * AuthService - Camada de Lógica de Negócio para Autenticação
 * Responsável por login, logout e geração de tokens
 */
class AuthService {
  
  /**
   * Realizar login
   * @param {string} email - Email do usuário
   * @param {string} senha - Senha do usuário
   * @returns {Promise<Object>} {token, usuario}
   * @throws {Error} Se credenciais inválidas
   */
  async login(email, senha) {
    // Validações
    if (!email || !senha) {
      throw new Error('Email e senha são obrigatórios');
    }

    // Buscar usuário
    const usuario = await UsuarioDAO.findByEmail(email);
    
    if (!usuario) {
      throw new Error('Email ou senha inválidos');
    }

    // Verificar senha
    const senhaValida = await bcrypt.compare(senha, usuario.senha);
    
    if (!senhaValida) {
      throw new Error('Email ou senha inválidos');
    }

    // Se for cliente, buscar dados do cliente
    let clienteData = null;
    if (usuario.tipo === 'cliente') {
      const cliente = await ClienteDAO.findByUsuarioId(usuario.id);
      if (cliente) {
        clienteData = {
          cliente_id: cliente.id,
          endereco: cliente.endereco,
          telefone: cliente.telefone
        };
      }
    }

    // Gerar token JWT
    const token = this.gerarToken(usuario);

    // Retornar dados sem senha
    const { senha: _, ...usuarioSemSenha } = usuario;

    return {
      token,
      usuario: {
        ...usuarioSemSenha,
        ...clienteData
      }
    };
  }

  /**
   * Registrar novo usuário
   * @param {Object} dados - {email, senha, nome, telefone, endereco}
   * @returns {Promise<Object>} {token, usuario}
   * @throws {Error} Se validação falhar
   */
  async registrar(dados) {
    // Validações
    this.validarDadosRegistro(dados);

    // Verificar se email já existe
    const emailExiste = await UsuarioDAO.emailExists(dados.email);
    if (emailExiste) {
      throw new Error('Email já cadastrado');
    }

    // Hash da senha
    const senha_hash = await bcrypt.hash(dados.senha, 10);

    // Criar usuário
    const usuarioId = await UsuarioDAO.create({
      email: dados.email,
      senha_hash: senha_hash,
      nome: dados.nome,
      tipo: 'cliente'
    });

    // Criar cliente vinculado ao usuário
    const clienteId = await ClienteDAO.create({
      usuario_id: usuarioId,
      nome: dados.nome,
      email: dados.email,
      telefone: dados.telefone || null,
      endereco: dados.endereco || null
    });

    const usuario = {
      id: usuarioId,
      email: dados.email,
      nome: dados.nome,
      tipo: 'cliente'
    };

    // Gerar token
    const token = this.gerarToken(usuario);

    return {
      token,
      usuario: {
        ...usuario,
        cliente_id: clienteId,
        endereco: dados.endereco || null,
        telefone: dados.telefone || null
      }
    };
  }

  /**
   * Alterar senha
   * @param {number} usuarioId - ID do usuário
   * @param {string} senhaAtual - Senha atual
   * @param {string} novaSenha - Nova senha
   * @returns {Promise<boolean>} true se alterada
   * @throws {Error} Se senha atual inválida
   */
  async alterarSenha(usuarioId, senhaAtual, novaSenha) {
    // Buscar usuário
    const usuario = await UsuarioDAO.findById(usuarioId);
    
    if (!usuario) {
      throw new Error('Usuário não encontrado');
    }

    // Buscar senha atual do banco
    const usuarioCompleto = await UsuarioDAO.findByEmail(usuario.email);

    // Verificar senha atual
    const senhaValida = await bcrypt.compare(senhaAtual, usuarioCompleto.senha);
    
    if (!senhaValida) {
      throw new Error('Senha atual incorreta');
    }

    // Validar nova senha
    if (!novaSenha || novaSenha.length < 6) {
      throw new Error('Nova senha deve ter no mínimo 6 caracteres');
    }

    // Hash da nova senha
    const senha_hash = await bcrypt.hash(novaSenha, 10);

    // Atualizar senha
    return await UsuarioDAO.updateSenha(usuarioId, senha_hash);
  }

  /**
   * Verificar token JWT
   * @param {string} token - Token JWT
   * @returns {Object} Dados do usuário decodificados
   * @throws {Error} Se token inválido
   */
  verificarToken(token) {
    try {
      return jwt.verify(token, process.env.JWT_SECRET);
    } catch (error) {
      throw new Error('Token inválido ou expirado');
    }
  }

  /**
   * Gerar token JWT
   * @param {Object} usuario - Dados do usuário
   * @returns {string} Token JWT
   */
  gerarToken(usuario) {
    const payload = {
      id: usuario.id,
      email: usuario.email,
      tipo: usuario.tipo
    };

    return jwt.sign(payload, process.env.JWT_SECRET, {
      expiresIn: '7d'
    });
  }

  /**
   * Validar dados de registro
   * @param {Object} dados - Dados a validar
   * @throws {Error} Se dados inválidos
   */
  validarDadosRegistro(dados) {
    if (!dados.email || !this.validarEmail(dados.email)) {
      throw new Error('Email inválido');
    }

    if (!dados.senha || dados.senha.length < 6) {
      throw new Error('Senha deve ter no mínimo 6 caracteres');
    }

    if (!dados.nome || dados.nome.trim().length < 3) {
      throw new Error('Nome deve ter no mínimo 3 caracteres');
    }

    if (dados.tipo && !['cliente', 'admin'].includes(dados.tipo)) {
      throw new Error('Tipo de usuário inválido');
    }
  }

  /**
   * Validar formato de email
   * @param {string} email - Email a validar
   * @returns {boolean} true se válido
   */
  validarEmail(email) {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(email);
  }
}

module.exports = new AuthService();
