# 🍽️ Ambiente Delivery

Sistema de Delivery de Comida desenvolvido como projeto acadêmico da disciplina de **Ambiente de Dados** - UNIFOR.

**Professor:** Dr. Pedro Gabriel Calíope Dantas Pinheiro  
**Implementação:** JavaScript/HTML (Node.js + Angular)

---

## 📋 Proposta Implementada

> **Sistema de Delivery de Comida**: Uma empresa de delivery precisa de um sistema para gerenciar clientes, pedidos e restaurantes parceiros. Cada pedido deve estar vinculado a um cliente e a um restaurante, podendo conter vários itens. É necessário registrar o status do pedido (em preparo, a caminho, entregue).

### Tabelas Implementadas (conforme especificação)
- ✅ **Cliente** (id_cliente, nome, telefone, endereço)
- ✅ **Restaurante** (id_restaurante, nome, tipo_cozinha, telefone)
- ✅ **Pedido** (id_pedido, id_cliente, id_restaurante, data_hora, status)
- ✅ **ItemPedido** (id_item, id_pedido, descrição, quantidade, preço)

---

## 📁 Estrutura do Projeto

```
ambiente-delivery/
├── frontend/           # Aplicação Angular 17+ (HTML/TypeScript)
├── backend/            # API Node.js + Express (JavaScript)
├── database-schema.sql # Script SQL independente
└── README.md           # Documentação do projeto
```

---

## 🚀 Início Rápido

### 1. Configurar Banco de Dados

```bash
mysql -u root -p < database-schema.sql
```

### 2. Configurar e Iniciar Backend

```bash
cd backend
npm install
cp .env.example .env    # Edite com suas credenciais MySQL
npm start               # Servidor em http://localhost:3000
```

### 3. Configurar e Iniciar Frontend

```bash
cd frontend
npm install
npm start               # Aplicação em http://localhost:4200
```

---

## 🗄️ Modelagem do Banco de Dados

### Tabelas
| Tabela | Campos |
|--------|--------|
| `clientes` | id, nome, telefone, endereco, usuario_id |
| `restaurante` | id, nome, categoria (tipo_cozinha), telefone |
| `pedidos` | id, cliente_id, restaurante_id, status, created_at (data_hora), total |
| `itens_pedido` | id, pedido_id, item_cardapio_id, quantidade, preco_unitario |
| `cardapio` | id, nome, descricao, preco, categoria, imagem_url, ativo |
| `usuarios` | id, nome, email, senha, tipo |

### Diagrama de Relacionamentos
```
clientes (1) ←───────→ (N) pedidos
                            │
restaurante (1) ←───────────┘
                            │
pedidos (1) ←───────→ (N) itens_pedido
                            │
cardapio (1) ←──────────────┘
```

### Integridade Referencial
- `pedidos.cliente_id` → `clientes.id` (ON DELETE CASCADE)
- `pedidos.restaurante_id` → `restaurante.id`
- `itens_pedido.pedido_id` → `pedidos.id` (ON DELETE CASCADE)
- `itens_pedido.item_cardapio_id` → `cardapio.id` (ON DELETE SET NULL)

---

## 🔌 API Endpoints

### Autenticação
| Método | Endpoint | Descrição |
|--------|----------|-----------|
| POST | `/api/auth/login` | Login |
| POST | `/api/auth/registro` | Registro de cliente |
| GET | `/api/auth/verify` | Verificar token |

### Clientes
| Método | Endpoint | Descrição |
|--------|----------|-----------|
| GET | `/api/clientes` | Listar todos (admin) |
| GET | `/api/clientes/:id` | Buscar por ID |
| POST | `/api/clientes` | Criar cliente |
| PUT | `/api/clientes/:id` | Atualizar cliente |

### Pedidos
| Método | Endpoint | Descrição |
|--------|----------|-----------|
| POST | `/api/pedidos` | Criar pedido |
| GET | `/api/pedidos` | Listar pedidos |
| GET | `/api/pedidos/:id` | Buscar por ID |
| PUT | `/api/pedidos/:id/status` | Atualizar status (admin) |
| GET | `/api/pedidos/estatisticas` | Estatísticas (admin) |

### Cardápio
| Método | Endpoint | Descrição |
|--------|----------|-----------|
| GET | `/api/cardapio` | Listar cardápio |
| GET | `/api/cardapio/categorias` | Listar categorias |
| GET | `/api/cardapio/:id` | Buscar item por ID |

### Restaurante
| Método | Endpoint | Descrição |
|--------|----------|-----------|
| GET | `/api/restaurante` | Dados do restaurante |

---

## 🔐 Credenciais de Teste

### Cliente
- **Email:** joao.silva@gmail.com
- **Senha:** 123456

### Administrador
- **Email:** admin@ambiente.com
- **Senha:** admin123

---

## 🛠️ Tecnologias

### Frontend
- Angular 17+ (Standalone Components)
- Bootstrap 5
- TypeScript
- RxJS

### Backend
- Node.js
- Express.js
- MySQL2
- JWT (autenticação)
- bcrypt (hash de senhas)

---

## ✅ Funcionalidades

### Cliente
- ✅ Registro e login com senha
- ✅ Visualizar cardápio por categorias
- ✅ Adicionar itens ao carrinho
- ✅ Finalizar pedido (endereço + pagamento)
- ✅ Acompanhar status dos pedidos
- ✅ Repetir pedido anterior
- ✅ Ocultar pedidos entregues

### Administrador
- ✅ Login separado
- ✅ Dashboard com estatísticas
- ✅ Visualizar todos os pedidos
- ✅ Atualizar status dos pedidos
- ✅ Listar clientes cadastrados

---

## 📊 Arquitetura do Backend (Boas Práticas)

O backend segue o padrão **DAO/Service/Controller** conforme solicitado:

```
backend/
├── config/
│   └── database.js         # Conexão MySQL (pool de conexões)
├── models/                  # Camada DAO (Data Access Object)
│   ├── ClienteDAO.js       # CRUD de clientes
│   ├── PedidoDAO.js        # CRUD de pedidos
│   ├── CardapioDAO.js      # CRUD do cardápio
│   ├── RestauranteDAO.js   # Dados do restaurante
│   └── UsuarioDAO.js       # Autenticação
├── services/                # Camada de Negócio
│   ├── ClienteService.js   # Regras de negócio de clientes
│   ├── PedidoService.js    # Regras de pedidos e status
│   ├── CardapioService.js  # Regras do cardápio
│   ├── RestauranteService.js
│   └── AuthService.js      # Autenticação JWT
├── controllers/             # Camada HTTP
│   ├── clientes.controller.js
│   ├── pedidos.controller.js
│   ├── cardapio.controller.js
│   ├── restaurante.controller.js
│   └── auth.controller.js
├── middleware/
│   └── auth.middleware.js  # Validação de token JWT
├── routes/                  # Definição de rotas REST
└── server.js               # Ponto de entrada
```

### Tratamento de Exceções
- Todos os controllers possuem try/catch
- Erros retornam status HTTP apropriados (400, 401, 404, 500)
- Validações em todas as operações críticas

---

## 🔒 Segurança

- ✅ Senhas criptografadas com bcrypt (10 rounds)
- ✅ Autenticação JWT (expira em 7 dias)
- ✅ Validação de tipos de usuário (cliente/admin)
- ✅ SQL injection protegido (prepared statements)
- ✅ CORS configurado

---

## 📝 Scripts

### Frontend
```bash
npm start          # Dev server (localhost:4200)
npm run build      # Build de produção
```

### Backend
```bash
npm start          # Servidor (localhost:3000)
npm run dev        # Com auto-reload (nodemon)
```

### Banco de Dados
```bash
mysql -u root -p < database-schema.sql    # Criar banco
mysql -u root -p ambiente_delivery        # Conectar
```

---

## 🎓 Projeto Acadêmico

**Disciplina:** Ambiente de Dados  
**Universidade:** UNIFOR - Universidade de Fortaleza  
**Professor:** Dr. Pedro Gabriel Calíope Dantas Pinheiro

### Requisitos Técnicos Atendidos
- ✅ Backend em JavaScript (Node.js + Express)
- ✅ Frontend em HTML (Angular + TypeScript)
- ✅ Conexão MySQL com prepared statements (proteção SQL injection)
- ✅ Tratamento de exceções em operações críticas
- ✅ Integridade referencial entre tabelas (Foreign Keys)
- ✅ Classes organizadas: DAO, Service, Controller
- ✅ Script SQL independente (`database-schema.sql`)
- ✅ Documentação completa do projeto
- ✅ CRUD funcional em todas as entidades

### Conceitos Aplicados
- Modelagem de dados relacional
- Relacionamentos (1:1, 1:N)
- Normalização de tabelas
- Transações SQL
- Arquitetura em camadas
- Autenticação e autorização
- API RESTful

---

