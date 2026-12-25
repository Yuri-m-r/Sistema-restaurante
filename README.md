# Sistema Restaurante

Aplicação web multiempresa para gestão de cozinha: cadastro de produtos (insumos), fichas técnicas com custo calculado, cardápios montados a partir das fichas e requisição de insumos gerada automaticamente.

> Projeto de estudo e portfólio, construído de forma incremental.

## 🚀 Demonstração
Acesse a versão online: https://sistema-restaurante-zeta-six.vercel.app/login

## Tecnologias

- [Next.js](https://nextjs.org/) (App Router) + [React](https://react.dev/) + [TypeScript](https://www.typescriptlang.org/)
- [Tailwind CSS](https://tailwindcss.com/) (classes semânticas centralizadas em `src/index.css`)
- [Formik](https://formik.org/) + [Yup](https://github.com/jquense/yup): formulários e validação
- [Supabase](https://supabase.com/): Auth (sessão em cookies via `@supabase/ssr`), PostgreSQL, RLS e funções RPC
- [Vitest](https://vitest.dev/): testes automatizados
- [Vercel](https://vercel.com/): hospedagem

## Funcionalidades

### Autenticação e empresa

- Cadastro, login e logout com e-mail e senha (Supabase Auth)
- **Modelo multiempresa:** cada usuário pertence a uma única empresa
- Primeiro acesso: criar uma empresa (vira `owner`) ou entrar por **código de convite** (vira `admin`)
- Cadastro da empresa com CNPJ mascarado; a validação definitiva (formato e dígitos verificadores, incluindo CNPJ alfanumérico) é feita no banco
- Página do proprietário com os dados da empresa e gerenciamento de convites (gerar, copiar, cancelar; validade de 7 dias, uso único)
- Rotas protegidas por estado (visitante, sem empresa, membro e proprietário), organizadas em grupos de rotas do App Router

### Produtos

- Listagem, busca por nome ou categoria, cadastro, edição e exclusão
- Bloqueio da exclusão de produto usado em ficha técnica

### Fichas técnicas

- Insumos dinâmicos com busca (combobox acessível), sem repetir o mesmo insumo
- Custo total calculado, datas de criação e de revisão automáticas (trigger)
- Impressão para PDF
- Bloqueio da exclusão de ficha usada em cardápio

### Cardápios e requisição

- Cardápio por dia da semana, com fichas técnicas e receitas previstas
- **Requisição de insumos automática:** soma os insumos de todas as fichas, multiplicados pelas receitas previstas, agrupando repetidos
- Impressão do cardápio, das fichas e da requisição

## Arquitetura e segurança

- **Isolamento por empresa com RLS:** cada tabela tem policies que filtram pela empresa do usuário autenticado (`private.current_company_id()`). O front não envia nem filtra `company_id`.
- **`company_id` resolvido no banco:** colunas com `DEFAULT private.current_company_id()` e RPCs que não recebem o id da empresa.
- **Chaves estrangeiras compostas** (`company_id` + `id`) impedem que registros de uma empresa referenciem os de outra.
- **Operações atômicas via RPC** (`create/update_complete_tech_data_sheet`, `create/update_complete_menu`): cabeçalho e itens são gravados na mesma transação.
- **RPCs `SECURITY DEFINER`** para criar empresa e gerenciar convites, usando `auth.uid()`, com `search_path` fixo, `REVOKE`/`GRANT` explícitos e códigos de erro próprios (`ZC001`–`ZC009`) lidos no front por `error.code`.
- **Escritas em Server Actions** (`src/api/server`): cada action verifica a sessão (`getClaims`) e o papel do usuário, revalida os dados com os mesmos schemas Yup e devolve `{ ok, data | error }`. Leituras, login, cadastro e logout continuam no navegador.
- **As actions não substituem a RLS:** um usuário autenticado ainda pode chamar a API do Supabase diretamente, então quem garante o isolamento é o banco.
- **A chave publicável no front é pública por natureza:** a proteção dos dados vem da RLS. Nunca use a `service_role` no front.
- Estado de autenticação tipado como união discriminada (`loading`, `unauthenticated`, `no-company`, `authenticated`, `error`).
- **Sessão:** guardada em cookies e renovada por `src/proxy.ts`. As guardas de rota rodam no navegador; a autorização real é a do banco (RLS e RPCs).

## Testes

```bash
npm test
```

Os testes do Vitest cobrem as funções utilitárias (`calcTotalCost`, `groupRequestProducts`, `formatCurrency`, `formatNumber`, `formatCnpj`, `normalizeSearch`, `toCamelCase` e `getRedirectPath`).

O isolamento entre empresas e as permissões do banco são verificados por um script SQL em `supabase/tests/rls_isolation_test.sql`, executado no SQL Editor do Supabase.

## Como executar

### Pré-requisitos

- Node.js 24 e npm
- Um projeto no [Supabase](https://supabase.com/)

### 1. Instalar

```bash
git clone URL_DO_REPOSITORIO
cd NOME_DA_PASTA
npm install
```

### 2. Banco de dados

1. Aplique as migrations de `supabase/migrations/` em ordem de nome (pela CLI do Supabase ou colando no SQL Editor).
2. Em **Authentication**, mantenha o login por e-mail e desative a confirmação de e-mail (o fluxo atual não a usa).
3. Opcional: rode `supabase/tests/rls_isolation_test.sql` no SQL Editor para validar as policies.

### 3. Variáveis de ambiente

Copie `.env.example` para `.env.local` e preencha com a URL do projeto e a chave publicável (em *Project Settings* no painel do Supabase):

```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=
```

### 4. Rodar

```bash
npm run dev
```

### Scripts

| Comando | Descrição |
|---|---|
| `npm run dev` | Servidor de desenvolvimento (http://localhost:3000) |
| `npm run build` | Verificação de tipos e build de produção |
| `npm start` | Servidor do build de produção |
| `npm run lint` | ESLint |
| `npm test` | Testes (Vitest) |

## Deploy

O projeto é preparado para a Vercel. Cadastre `NEXT_PUBLIC_SUPABASE_URL` e `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` nas variáveis de ambiente do projeto **antes do primeiro deploy**, porque o build depende delas.

## Estrutura

```text
src/
├── api/          # Chamadas ao Supabase no navegador (auth e leituras)
│   └── server/   # Server Actions (escritas), acesso a dados e verificação de acesso
├── app/          # Rotas e layouts (App Router); grupos definem o acesso
├── components/   # Modais, Modal, Combobox, navegação, ProtectedRoute
├── constants/    # Unidades, categorias, dias da semana, links
├── context/      # AuthContext e AuthProvider
├── hooks/        # useAuth, useFetch, useDebounce, useSignOut...
├── layouts/      # Layout principal
├── lib/supabase/ # Clientes Supabase (navegador, servidor e proxy)
├── types/        # Tipos TypeScript
├── utils/        # Funções utilitárias (com testes)
├── validation/   # Schemas Yup
├── views/        # Telas: Login, SignUp, FirstAccess, Home, Products, TechDataSheets, Menus, OwnerPage, NotFound
└── proxy.ts      # Renovação da sessão
supabase/
├── migrations/   # Schema, RPCs, triggers, RLS
└── tests/        # Testes SQL de isolamento
```

## Limitações conhecidas

- **Sem confirmação de e-mail:** qualquer e-mail pode criar conta. Exige configurar SMTP no Supabase.
- **Sem recuperação de senha.**
- **Gestão de equipe incompleta:** o proprietário não consegue remover administradores nem transferir a propriedade da empresa.
- **Convites por código digitado:** o código tem 10 caracteres hexadecimais e não há limite de tentativas de uso. Não há envio por e-mail.
- **Dois perfis apenas:** `owner` e `admin`. Admin tem as mesmas permissões do proprietário nos dados da empresa, exceto convites e a página da empresa.
- **Busca no front:** a listagem carrega todos os registros da empresa e filtra no navegador. Adequado para o volume esperado, mas não escala para milhares de itens (sem paginação).
- **Exclusões simples:** produtos e fichas em uso são bloqueados por chave estrangeira; não há "arquivar" nem histórico de alterações de custo.
- **Cobertura de testes:** os testes automatizados cobrem funções utilitárias e Server Actions (com Supabase simulado); componentes e leituras ainda não têm testes.
- **Categorias fixas:** produtos e fichas técnicas usam listas pré-definidas (categorias, unidades e dias da semana). O usuário só pode escolher entre elas e não consegue criar categorias próprias. Alterar a lista exige mudar o código e a migration do banco.

## Próximos passos

- [x] Migração do JSON Server para Supabase (PostgreSQL)
- [x] Login, cadastro e primeiro acesso
- [x] RLS definitiva e testes de isolamento
- [ ] Confirmação de e-mail e recuperação de senha
- [ ] Remoção de administradores e transferência de propriedade
- [ ] Paginação e busca no servidor
- [ ] Testes de componentes
- [ ] Backend próprio
- [ ] Implementar cadastro de categorias

## Autor

Yuri Rangel
