const jwt = require('jsonwebtoken');

// ============================================
// MIDDLEWARE DE AUTENTICAÇÃO
// ============================================
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

  if (!token) {
    return res.status(401).json({ error: 'Token não fornecido' });
  }

  jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ error: 'Token inválido ou expirado' });
    }
    
    req.user = user; // { id, email, role }
    next();
  });
};

// ============================================
// MIDDLEWARE DE AUTORIZAÇÃO (ADMIN)
// ============================================
const requireAdmin = (req, res, next) => {
  // O token JWT tem 'tipo', não 'role'
  if (req.user.tipo !== 'admin') {
    return res.status(403).json({ error: 'Acesso negado. Requer permissão de administrador.' });
  }
  next();
};

// ============================================
// MIDDLEWARE DE AUTORIZAÇÃO (CLIENT)
// ============================================
const requireClient = (req, res, next) => {
  // O token JWT tem 'tipo', não 'role'
  if (req.user.tipo !== 'cliente') {
    return res.status(403).json({ error: 'Acesso negado. Apenas clientes podem acessar.' });
  }
  next();
};

module.exports = {
  authenticateToken,
  requireAdmin,
  requireClient
};
