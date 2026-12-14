# Gestão Financeira Corporativa

MVP de uma plataforma interna para registrar e acompanhar movimentações financeiras por categoria. API em NestJS e interface em React, com TypeScript dos dois lados.

- **Repositório:** https://github.com/mateuspistillo/fintech-expenses-challenge
- **Deploy (front):** https://fintech-expenses-challenge-sepia.vercel.app
- **Deploy (API):** https://fintech-api-8bk5.onrender.com

**Usuário de teste (seed):**

- E-mail: `avaliador@teste.com`
- Senha: `123456`

> **Atenção:** a API está no plano gratuito do Render, que "adormece" após alguns minutos sem uso. O primeiro login pode levar até 1 minuto. Depois disso, responde normalmente.

## Funcionalidades

- Registro e login com JWT; rotas protegidas por guard
- Cada usuário enxerga apenas os próprios dados
- CRUD de categorias
- CRUD de transações com filtros (tipo, categoria e período) e paginação
- Dashboard calculado na API: saldo atual, entradas e saídas do período e top 3 categorias de saída
- Interface com feedback visual de erro e sucesso

## Stack

| Camada | Tecnologias |
| Backend | NestJS, TypeScript (strict), TypeORM, PostgreSQL, JWT, class-validator |
| Frontend | React 18+, TypeScript, Vite, React Router, React Query, Axios, styled-components |
| Testes | Jest (unitários) |

## Decisões técnicas

### Backend

- **Módulos por responsabilidade:** `AuthModule`, `UsersModule`, `CategoriesModule` e `TransactionsModule`, cada um com controller, service, entidade e DTOs próprios.
- **Autorização por usuário:** toda consulta filtra por `userId`, extraído do token. Ao criar ou editar uma transação, o service confirma que a categoria pertence ao mesmo usuário.
- **DTOs e validação:** `class-validator` com `ValidationPipe` global (`whitelist` descarta campos não declarados e `transform` converte tipos).
- **Migrations:** o banco só muda por migrations (`synchronize: false`).
- **Valores monetários:** coluna `numeric(12,2)`, para evitar erros de arredondamento de ponto flutuante.
- **Dashboard no banco:** os totais são calculados com agregações SQL, e não no frontend.
- **Erros padronizados:** filtro global de exceções, com resposta no formato `{ statusCode, message, path, timestamp }`. Erros inesperados viram 500 genéricos, e o detalhe vai só para o log.
- **Exclusão de categoria em uso:** a API responde 409 com mensagem clara, em vez de um erro genérico.

### Frontend

- **Estado:** **React Query** para estado de servidor (listas, dashboard, cache e invalidação) e **Context API** apenas para a sessão do usuário. Evitei Redux e Zustand porque não há estado global de cliente que justifique.
- **Componentes:** funcionais e pequenos, com lógica de dados isolada em hooks (`useTransactions`, `useCategories`, `useDashboard`).
- **Tipagem:** os tipos em `src/types.ts` espelham as respostas da API, sem `any`.
- **Estilo:** styled-components, sem design system elaborado.

## Como rodar localmente

### Pré-requisitos

- Node.js 20+
- Docker (para o PostgreSQL) ou um PostgreSQL local

### 1. Banco de dados

Na raiz do projeto:

```bash
docker compose up -d
```

### 2. Backend

```bash
cd backend
npm install
```

Crie `backend/.env`:

```env
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=postgres
DB_NAME=fintech
JWT_SECRET=troque-por-uma-frase-longa-e-aleatoria
```

Rode as migrations e inicie:

```bash
npm run typeorm -- migration:run
npm run start:dev
```

A API sobe em `http://localhost:3000`.

### 3. Frontend

```bash
cd frontend
npm install
```

Crie `frontend/.env`:

```env
VITE_API_URL=http://localhost:3000
```

```bash
npm run dev
```

A interface sobe em `http://localhost:5173`.

### Testes

```bash
cd backend
npm test
```

Os testes unitários cobrem as regras de maior risco: hash de senha, login e isolamento de dados por usuário.

## Deploy

- **Banco:** PostgreSQL no Neon
- **API:** Render (root directory `backend`). O build instala as dependências, compila e roda as migrations automaticamente.
- **Front:** Vercel (root directory `frontend`), com `vercel.json` para as rotas do React Router.

Variáveis de ambiente em produção:

| Serviço | Variável       | Descrição                       |
|---------|----------------|---------------------------------|
| API     | `DATABASE_URL` | Connection string do PostgreSQL |
| API     | `JWT_SECRET`   | Segredo de assinatura do JWT    |
| API     | `FRONTEND_URL` | Origem permitida no CORS        |
| Front   | `VITE_API_URL` | URL pública da API              |

## Principais endpoints

| Método | Rota | Descrição |
| ------ | ---- | --------- |
| POST   | `/auth/register` | Cria usuário |
| POST   | `/auth/login` | Devolve o JWT |
| GET    | `/auth/me` | Dados do token |
| GET/POST | `/categories` | Lista e cria categorias |
| PATCH/DELETE | `/categories/:id` | Edita e exclui |
| GET/POST | `/transactions` | Lista (filtros e paginação) e cria |
| PATCH/DELETE | `/transactions/:id` | Edita e exclui |
| GET    | `/transactions/dashboard` | Indicadores do período |

Filtros da listagem: `page`, `limit`, `type`, `categoryId`, `startDate`, `endDate`.

## Limitações e próximos passos

- O token fica no `localStorage`, que é simples, mas exposto a XSS. Com mais tempo, usaria cookie `httpOnly` e refresh token.
- O saldo atual considera todas as transações do usuário, enquanto entradas, saídas e top 3 respeitam o período filtrado.
- Há apenas testes unitários no backend. Faltam testes e2e da API e testes de componentes no front.
- Categorias não têm paginação, o que é aceitável para o volume esperado.
- Não implementei rate limit nem recuperação de senha.