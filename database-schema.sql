-- Banco de Dados - Sistema de Delivery
-- Projeto Acadêmico - Schema Completo

CREATE DATABASE IF NOT EXISTS ambiente_delivery;
USE ambiente_delivery;

-- ============================================
-- TABELAS
-- ============================================

-- Tabela de Usuários
CREATE TABLE usuarios (
  id INT PRIMARY KEY AUTO_INCREMENT,
  nome VARCHAR(100) NOT NULL,
  email VARCHAR(100) UNIQUE NOT NULL,
  senha VARCHAR(255) NOT NULL,
  tipo ENUM('cliente', 'admin') NOT NULL DEFAULT 'cliente',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabela de Clientes
CREATE TABLE clientes (
  id INT PRIMARY KEY AUTO_INCREMENT,
  usuario_id INT UNIQUE,
  nome VARCHAR(100) NOT NULL,
  email VARCHAR(100) UNIQUE NOT NULL,
  telefone VARCHAR(20),
  endereco TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE
);

-- Tabela de Restaurante
CREATE TABLE restaurante (
  id INT PRIMARY KEY DEFAULT 1,
  nome VARCHAR(100) NOT NULL,
  categoria VARCHAR(50),
  tempo_entrega VARCHAR(20),
  taxa_entrega DECIMAL(10,2) DEFAULT 0.00,
  endereco VARCHAR(255),
  telefone VARCHAR(20)
);

-- Tabela de Cardápio
CREATE TABLE cardapio (
  id INT PRIMARY KEY AUTO_INCREMENT,
  nome VARCHAR(100) NOT NULL,
  descricao TEXT,
  preco DECIMAL(10,2) NOT NULL,
  categoria VARCHAR(50) NOT NULL,
  imagem_url VARCHAR(500),
  ativo TINYINT DEFAULT 1,
  INDEX idx_categoria (categoria),
  INDEX idx_ativo (ativo)
);

-- Tabela de Pedidos
CREATE TABLE pedidos (
  id INT PRIMARY KEY AUTO_INCREMENT,
  cliente_id INT NOT NULL,
  restaurante_id INT NOT NULL DEFAULT 1,
  status ENUM('pendente', 'em_preparo', 'a_caminho', 'entregue', 'cancelado') DEFAULT 'pendente',
  total DECIMAL(10,2) NOT NULL,
  endereco_entrega TEXT NOT NULL,
  forma_pagamento VARCHAR(50),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (cliente_id) REFERENCES clientes(id) ON DELETE CASCADE,
  FOREIGN KEY (restaurante_id) REFERENCES restaurante(id),
  INDEX idx_cliente (cliente_id),
  INDEX idx_restaurante (restaurante_id),
  INDEX idx_status (status),
  INDEX idx_created_at (created_at)
);

-- Tabela de Itens do Pedido
CREATE TABLE itens_pedido (
  id INT PRIMARY KEY AUTO_INCREMENT,
  pedido_id INT NOT NULL,
  item_cardapio_id INT,
  quantidade INT NOT NULL DEFAULT 1,
  preco_unitario DECIMAL(10,2) NOT NULL,
  FOREIGN KEY (pedido_id) REFERENCES pedidos(id) ON DELETE CASCADE,
  FOREIGN KEY (item_cardapio_id) REFERENCES cardapio(id) ON DELETE SET NULL,
  INDEX idx_pedido (pedido_id)
);

-- ============================================
-- DADOS INICIAIS
-- ============================================

-- Restaurante
INSERT INTO restaurante (id, nome, categoria, tempo_entrega, taxa_entrega, endereco, telefone) VALUES
(1, 'Ambiente Delivery', 'Italiana', '30-40 min', 5.00, 'Av. Beira Mar, 3980 - Mucuripe, Fortaleza - CE', '(85) 3456-7890');

-- Usuário de teste (Senha: 123456)
INSERT INTO usuarios (nome, email, senha, tipo) VALUES
('João Silva', 'joao.silva@gmail.com', '$2b$10$fPNjoFwzJIFyyHbL2mqma.wg4/tuu5LoY3ruDBCBiLwrGWeHzyeVS', 'cliente');

-- Usuário admin (Senha: admin123)
INSERT INTO usuarios (nome, email, senha, tipo) VALUES
('Administrador', 'admin@ambiente.com', '$2b$10$S0j7Zud/RqK.zzamW4vgh.9qylKhvdhv1EOIjOYFt2xgOuSIz13Gu', 'admin');

-- Cliente vinculado ao usuário João Silva
INSERT INTO clientes (usuario_id, nome, email, telefone, endereco) VALUES
(1, 'João Silva', 'joao.silva@gmail.com', '(85) 98765-4321', 'Rua Desembargador Leite Albuquerque, 850 - Aldeota, Fortaleza - CE');

-- Cardápio
INSERT INTO cardapio (nome, descricao, preco, categoria, imagem_url, ativo) VALUES
-- Pizzas
('Pizza Margherita', 'Molho de tomate, mussarela, tomate e manjericão', 45.90, 'Pizzas', 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=300&h=200&fit=crop', 1),
('Pizza Calabresa', 'Molho, mussarela, calabresa e cebola', 48.90, 'Pizzas', 'https://images.unsplash.com/photo-1628840042765-356cda07504e?w=300&h=200&fit=crop', 1),
('Pizza Portuguesa', 'Presunto, ovos, cebola, azeitona e ervilha', 52.90, 'Pizzas', 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=300&h=200&fit=crop', 1),
('Pizza Quatro Queijos', 'Mussarela, provolone, gorgonzola e parmesão', 55.90, 'Pizzas', 'https://images.unsplash.com/photo-1571997478779-2adcbbe9ab2f?w=300&h=200&fit=crop', 1),

-- Massas
('Lasanha Bolonhesa', 'Massa, molho bolonhesa e queijo gratinado', 38.90, 'Massas', 'https://images.unsplash.com/photo-1574894709920-11b28e7367e3?w=300&h=200&fit=crop', 1),
('Espaguete Carbonara', 'Espaguete com molho carbonara e bacon', 35.90, 'Massas', 'https://images.unsplash.com/photo-1612874742237-6526221588e3?w=300&h=200&fit=crop', 1),
('Ravioli ao Sugo', 'Ravioli recheado com molho de tomate artesanal', 42.90, 'Massas', 'https://images.unsplash.com/photo-1587740908075-9e245070dfaa?w=300&h=200&fit=crop', 1),

-- Pratos Principais
('Filé à Parmegiana', 'Filé bovino empanado com molho e queijo', 58.90, 'Pratos Principais', 'https://images.unsplash.com/photo-1632778149955-e80f8ceca2e8?w=300&h=200&fit=crop', 1),
('Frango Grelhado', 'Peito de frango grelhado com legumes', 42.90, 'Pratos Principais', 'https://images.unsplash.com/photo-1598103442097-8b74394b95c6?w=300&h=200&fit=crop', 1),
('Picanha na Chapa', 'Picanha grelhada com arroz e farofa', 68.90, 'Pratos Principais', 'https://images.unsplash.com/photo-1558030006-450675393462?w=300&h=200&fit=crop', 1),

-- Sobremesas
('Tiramisu', 'Sobremesa italiana com café e mascarpone', 22.90, 'Sobremesas', 'https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?w=300&h=200&fit=crop', 1),
('Pudim de Leite', 'Pudim caseiro com calda de caramelo', 18.90, 'Sobremesas', 'https://images.unsplash.com/photo-1624353365286-3f8d62daad51?w=300&h=200&fit=crop', 1),
('Petit Gateau', 'Bolinho de chocolate quente com sorvete', 24.90, 'Sobremesas', 'https://images.unsplash.com/photo-1607920591413-4ec007e70023?w=300&h=200&fit=crop', 1),

-- Bebidas
('Refrigerante Lata', 'Coca-Cola, Guaraná ou Fanta 350ml', 6.90, 'Bebidas', 'https://images.unsplash.com/photo-1554866585-cd94860890b7?w=300&h=200&fit=crop', 1),
('Suco Natural', 'Laranja, limão ou maracujá 500ml', 12.90, 'Bebidas', 'https://images.unsplash.com/photo-1600271886742-f049cd451bba?w=300&h=200&fit=crop', 1),
('Água Mineral', 'Água sem gás 500ml', 4.90, 'Bebidas', 'https://images.unsplash.com/photo-1548839140-29a749e1cf4d?w=300&h=200&fit=crop', 1);

-- ============================================
-- INFORMAÇÕES IMPORTANTES
-- ============================================

-- CREDENCIAIS DE ACESSO:
-- Cliente: joao.silva@gmail.com / 123456
-- Admin: admin@ambiente.com / admin123

-- RELACIONAMENTOS:
-- usuarios (id=1) -> clientes (usuario_id=1, id=1)
-- pedidos usa cliente_id (referencia clientes.id, não usuarios.id)
-- itens_pedido usa pedido_id e item_cardapio_id

-- CAMPOS IMPORTANTES:
-- cardapio.ativo: TINYINT - usado no código como boolean
-- pedidos.created_at: TIMESTAMP - usado como dataPedido no frontend
-- clientes.usuario_id: FK para usuarios - permite autenticação
-- usuarios.tipo: ENUM - valida se é 'cliente' ou 'admin' no login
