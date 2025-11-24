const AuthService = require('../services/AuthService');

/**
 * AuthController - Camada de Controle HTTP
 * Responsável por receber requisições e retornar respostas HTTP
 */

// ============================================
// LOGIN
// ============================================
exports.login = async (req, res) => {
  try {
    const { email, senha } = req.body;
    const resultado = await AuthService.login(email, senha);
    res.json(resultado);
  } catch (error) {
    const status = error.message.includes('inválidos') || error.message.includes('obrigatórios') ? 401 : 500;
    res.status(status).json({ error: error.message });
  }
};

// ============================================
// REGISTRAR NOVO USUÁRIO
// ============================================
exports.registrar = async (req, res) => {
  try {
    const resultado = await AuthService.registrar(req.body);
    res.status(201).json(resultado);
  } catch (error) {
    const status = error.message.includes('já cadastrado') ||
                   error.message.includes('inválid') ||
                   error.message.includes('obrigatório') ? 400 : 500;
    res.status(status).json({ error: error.message });
  }
};

// ============================================
// LOGOUT
// ============================================
exports.logout = async (req, res) => {
  try {
    res.json({ message: 'Logout realizado com sucesso' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// ============================================
// ALTERAR SENHA
// ============================================
exports.alterarSenha = async (req, res) => {
  try {
    const { senhaAtual, novaSenha } = req.body;
    const usuarioId = req.user.id;
    
    await AuthService.alterarSenha(usuarioId, senhaAtual, novaSenha);
    res.json({ message: 'Senha alterada com sucesso' });
  } catch (error) {
    const status = error.message.includes('incorreta') ||
                   error.message.includes('inválid') ? 400 : 500;
    res.status(status).json({ error: error.message });
  }
};

// ============================================
// VERIFICAR AUTENTICAÇÃO
// ============================================
exports.verificarAuth = async (req, res) => {
  try {
    res.json({ usuario: req.user });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
