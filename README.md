# Estadão - Gerenciador de Produtos

Sistema de gerenciamento de produtos com backend PHP e frontend React/TypeScript.

## 📋 Instruções de Execução

### Pré-requisitos

- **Backend**: PHP 7.4+ com suporte a SQLite
- **Frontend**: Node.js 16+ e npm/yarn

### Backend

#### 1. Configuração inicial

```bash
cd backend
php -S localhost:8000
```

O servidor PHP rodará na porta `8000` e criará automaticamente:
- Banco de dados `database.sqlite`
- Tabela `products` com as colunas necessárias

#### 2. Verificar a API

```bash
# Listar todos os produtos (GET - sem autenticação)
curl http://localhost:8000/products

# Listar um produto específico (GET - sem autenticação)
curl http://localhost:8000/products/1

# Criar produto (POST - requer API_KEY)
curl -X POST http://localhost:8000/products \
  -H "Content-Type: application/json" \
  -H "X-API-KEY: ET2AN3E6s69o7tMGZ1j906rs" \
  -d '{"name":"Produto","price":99.99,"category":"Eletrônicos","status":"active"}'

# Atualizar produto (PUT - requer API_KEY)
curl -X PUT http://localhost:8000/products/1 \
  -H "Content-Type: application/json" \
  -H "X-API-KEY: ET2AN3E6s69o7tMGZ1j906rs" \
  -d '{"name":"Novo Nome","price":199.99,"category":"Eletrônicos","status":"active"}'

# Deletar produto (DELETE - requer API_KEY)
curl -X DELETE http://localhost:8000/products/1 \
  -H "X-API-KEY: ET2AN3E6s69o7tMGZ1j906rs"
```

### Frontend

#### 1. Instalação de dependências

```bash
cd frontend
npm install
```

#### 2. Desenvolvimento

```bash
npm run dev
```

Acesse a aplicação em `http://localhost:5173`

#### 3. Build para produção

```bash
npm run build
```

#### 4. Preview da build

```bash
npm run preview
```

#### 5. Verificação de lint

```bash
npm run lint
```

## 🔐 Variáveis de Ambiente

### Backend (.env recomendado)

Atualmente, a configuração está hardcoded em `backend/config.php`. Para produção, recomenda-se usar variáveis de ambiente:

```php
// Criar arquivo .env no diretório backend
DB_TYPE=sqlite
DB_PATH=./database.sqlite
API_KEY=ET2AN3E6s69o7tMGZ1j906rs
CORS_ORIGIN=http://localhost:5173
```

**Arquivo: `backend/config.php`**
```php
<?php
$db_path = getenv('DB_PATH') ?: __DIR__ . "/database.sqlite";
$api_key = getenv('API_KEY') ?: "ET2AN3E6s69o7tMGZ1j906rs";
define("API_KEY", $api_key);
// ... resto da configuração
```

### Frontend (.env.local)

Criar arquivo `frontend/.env.local`:

```
VITE_API_URL=http://localhost:8000
VITE_API_KEY=ET2AN3E6s69o7tMGZ1j906rs
```

Usar na aplicação:
```typescript
const apiBaseURL = import.meta.env.VITE_API_URL || 'http://localhost:8000';
```

## 🗑️ Estratégia de Delete: Hard Delete

### Decisão Tomada: **Hard Delete**

Optou-se por implementar **Hard Delete** (exclusão permanente) na operação de remoção de produtos.

### Implementação

**Arquivo: `backend/ProductModel.php`**
```php
public function delete($id) {
    $stmt = $this->db->prepare("DELETE FROM products WHERE id=?");
    return $stmt->execute([$id]);
}
```

O comando SQL executa `DELETE FROM products WHERE id=?`, que remove o registro permanentemente do banco de dados.

### Justificativa

| Aspecto | Hard Delete | Soft Delete |
|--------|------------|------------|
| **Conformidade LGPD** | ✅ Atende direito ao esquecimento | ❌ Dados retidos |
| **Simplicity** | ✅ Sem coluna `deleted_at` | ❌ Lógica adicional |
| **Performance** | ✅ Sem filtros adicionais | ❌ WHERE adicional |
| **Recuperação** | ❌ Impossível sem backup | ✅ Possível reverter |
| **Auditoria** | ❌ Sem histórico de deleção | ✅ Rastreável |

### Trade-off Aceito
- **Perda**: Impossibilidade de recuperar dados removidos (sem backup externo)
- **Ganho**: Simplicidade, conformidade com LGPD e melhor performance de queries

## 🏗️ Decisões Técnicas e Trade-offs

### 1. **Frontend: React + TypeScript + Vite**

**Decisão**: React funcional com TypeScript e Vite para bundler

**Justificativa**:
- ✅ TypeScript reduz bugs em tempo de desenvolvimento
- ✅ Vite oferece HMR instantâneo e build rápido
- ✅ React Query (`@tanstack/react-query`) simplifica cache e sincronização
- ✅ Ecossistema maduro com excelente comunidade

**Trade-off**:
- Overhead inicial de configuração vs. rapidez de desenvolvimento
- Tamanho do bundle (mitigado com tree-shaking do Vite)

### 2. **Backend: PHP com SQLite**

**Decisão**: PHP puro com SQLite (sem framework)

**Justificativa**:
- ✅ Simplicidade: sem dependências externas
- ✅ SQLite: zero-config, ideal para prototipagem
- ✅ Roteador custom: implementação didática

**Trade-off**:
- ❌ Sem ORM: queries SQL manuais (propenso a erros)
- ❌ Sem validação automática
- ⚠️ Para produção, seria recomendado Laravel/Symfony

### 3. **Autenticação: API Key simples**

**Decisão**: Header `X-API-KEY` para escrita

**Justificativa**:
- ✅ Simples para MVP
- ✅ Diferencia acesso read vs. write
- ✅ Fácil de testar

**Trade-off**:
- ❌ Sem proteção contra CSRF
- ❌ Sem rate limiting
- ⚠️ Para produção: OAuth2 ou JWT com refresh tokens

### 4. **Caching: Em Memória (JSON)**

**Decisão**: Cache de produtos em arquivo `cache.json`

**Justificativa**:
- ✅ Simples, sem redis/memcached
- ✅ Persist entre requisições
- ✅ Melhora performance de listagem

**Trade-off**:
- ❌ Sem invalidação automática em atualizações
- ❌ Race condition potencial em escrita simultânea
- ⚠️ Redis seria melhor para produção

### 5. **Roteamento: Custom Router**

**Decisão**: Router customizado em vez de framework

**Justificativa**:
- ✅ Controle total
- ✅ Sem overhead de framework
- ✅ Didático para entender fluxo

**Trade-off**:
- ❌ Menos funcionalidades (middlewares, etc.)
- ⚠️ Não escalável para aplicações grandes

### 6. **Banco de Dados: SQLite vs PostgreSQL/MySQL**

**Decisão**: SQLite para desenvolvimento

**Justificativa**:
- ✅ Zero configuração
- ✅ Ideal para prototipagem
- ✅ Arquivo único

**Trade-off**:
- ❌ Não ideal para concorrência alta
- ❌ Limite de conexões simultâneas
- ⚠️ Para produção: PostgreSQL ou MySQL

## ⏱️ O que Faria com Mais Tempo

  - Implementar um front-end (UI/UX) melhor e mais bonito
  - Implementar paginação no backend (código comentado)
  - Busca por range de preço
  - Múltiplas categorias
  - Data de criação customizável
  - Upload de imagens (S3/Cloudinary)
  - Histórico de alterações (audit log)
  - Relatórios/Dashboard
  - Export para CSV/PDF

- [ ] **Observabilidade**
  - APM (Application Performance Monitoring)
  - Logging centralizado (ELK/Datadog)
  - Alertas automáticos

## 📁 Estrutura do Projeto

```
estadao/
├── backend/
│   ├── config.php           # Configuração e conexão DB
│   ├── index.php            # Router e middleware
│   ├── ProductController.php # Controller para produtos
│   ├── ProductModel.php      # Model e queries SQL
│   ├── Router.php            # Router customizado
│   ├── Cache.php             # Cache em arquivo
│   ├── database.sqlite       # Banco de dados (auto-criado)
│   ├── schema.sql            # Schema do banco
│   └── tests/                # Testes
│
└── frontend/
    ├── src/
    │   ├── api/              # Chamadas à API (axios)
    │   ├── components/       # Componentes React
    │   ├── pages/            # Páginas/rotas
    │   ├── types/            # Tipos TypeScript
    │   ├── hooks/            # Custom hooks
    │   ├── styles/           # CSS dos componentes
    │   ├── App.tsx           # Componente raiz
    │   └── main.tsx          # Entry point
    ├── package.json          # Dependências
    ├── vite.config.ts        # Configuração Vite
    └── tsconfig.json         # Configuração TypeScript
```

## 🔗 Endpoints da API

| Método | Endpoint | Autenticação | Descrição |
|--------|----------|--------------|-----------|
| GET | `/products` | ❌ | Listar todos produtos |
| GET | `/products/{id}` | ❌ | Obter produto específico |
| POST | `/products` | ✅ | Criar novo produto |
| PUT | `/products/{id}` | ✅ | Atualizar produto |
| DELETE | `/products/{id}` | ✅ | Remover produto |

## 📝 Exemplo de Payload

```json
{
  "name": "Notebook Dell",
  "price": 3499.99,
  "category": "Eletrônicos",
  "status": "active"
}
```

## 🤝 Contribuindo

Para sugestões ou problemas, veja as seções de decisões técnicas para entender o contexto de cada escolha.

## 📄 Licença

MIT