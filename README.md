# Sistema Restaurante

Aplicação web multiempresa para gestão de cozinha: cadastro de produtos (insumos), fichas técnicas com custo calculado, cardápios montados a partir das fichas e requisição de insumos gerada automaticamente.

> Projeto de estudo e portfólio, construído de forma incremental.

**Demo:** (https://yuri-m-r.github.io/Sistema-restaurante/)

## Tecnologias

- [React](https://react.dev/) + [TypeScript](https://www.typescriptlang.org/) + [Vite](https://vitejs.dev/)
- [Tailwind CSS](https://tailwindcss.com/) (classes semânticas centralizadas em `src/index.css`)
- [React Router](https://reactrouter.com/): rotas protegidas por perfil
- [Formik](https://formik.org/) + [Yup](https://github.com/jquense/yup): formulários e validação
- [Supabase](https://supabase.com/): Auth, PostgreSQL, RLS e funções RPC
- [Vitest](https://vitest.dev/): testes automatizados
- GitHub Actions + GitHub Pages: deploy

## Funcionalidades

### Autenticação e empresa

- Cadastro, login e logout com e-mail e senha (Supabase Auth)
- **Modelo multiempresa:** cada usuário pertence a uma única empresa
- Primeiro acesso: criar uma empresa (vira `owner`) ou entrar por **código de convite** (vira `admin`)
- Cadastro da empresa com CNPJ mascarado; a validação definitiva (formato e dígitos verificadores, incluindo CNPJ alfanumérico) é feita no banco
- Página do proprietário com os dados da empresa e gerenciamento de convites (gerar, copiar, cancelar; validade de 7 dias, uso único)
- Rotas protegidas por estado: visitante, sem empresa, membro e proprietário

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
- **Chave `anon` no front é pública por natureza:** a proteção dos dados vem da RLS. Nunca use a `service_role` no front.
- Estado de autenticação tipado como união discriminada (`loading`, `unauthenticated`, `no-company`, `authenticated`, `error`).

## Testes

```bash
npm test
```

Os testes do Vitest cobrem as funções utilitárias: `calcTotalCost`, `groupRequestProducts`, `formatCurrency`, `formatNumber`, `formatCnpj`, `normalizeSearch`, `toCamelCase` e `getRedirectPath`.

O isolamento entre empresas e as permissões do banco são verificados por um script SQL em `supabase/tests/rls_isolation_test.sql`, executado no SQL Editor do Supabase.

## Como executar

### Pré-requisitos

- Node.js e npm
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

Copie `.env.example` para `.env` e preencha com os dados de *Project Settings → API*:

```env
VITE_SUPABASE_URL=
VITE_SUPABASE_ANON_KEY=
```

### 4. Rodar

```bash
npm run dev
```

### Scripts

| Comando | Descrição |
|---|---|
| `npm run dev` | Servidor de desenvolvimento |
| `npm run build` | Verificação de tipos e build de produção |
| `npm run lint` | ESLint |
| `npm test` | Testes (Vitest) |

## Deploy

O workflow `.github/workflows/deploy.yml` publica no GitHub Pages a cada push na `main`. Configure em *Settings → Secrets and variables → Actions* os secrets `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY`, e em *Settings → Pages* a fonte **GitHub Actions**.

## Estrutura

```text
src/
├── api/          # Chamadas ao Supabase (auth, empresa, produtos, fichas, cardápios)
├── components/   # Modais, Modal, Combobox, navegação, ProtectedRoute
├── constants/    # Unidades, categorias, dias da semana, links
├── context/      # AuthContext e AuthProvider
├── errors/       # Erros personalizados (ex.: item em uso)
├── hooks/        # useAuth, useFetch, useDebounce, useSignOut...
├── layouts/      # Layout principal
├── pages/        # Login, SignUp, FirstAccess, Home, Products, TechDataSheets, Menus, OwnerPage, NotFound
├── types/        # Tipos TypeScript
├── utils/        # Funções utilitárias (com testes)
├── validation/   # Schemas Yup
├── App.tsx       # Rotas
└── main.tsx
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
- **Cobertura de testes:** os testes automatizados do front cobrem só funções utilitárias; componentes e chamadas à API ainda não têm testes.
- **Categorias fixas:** produtos e fichas técnicas usam listas pré-definidas (categorias, unidades e dias da semana). O usuário só pode escolher entre elas e não consegue criar categorias próprias. Alterar a lista exige mudar o código e a migration do banco.

## Próximos passos

- [x] Migração do JSON Server para Supabase (PostgreSQL)
- [x] Login, cadastro e primeiro acesso
- [x] RLS definitiva e testes de isolamento
- [ ] Confirmação de e-mail e recuperação de senha
- [ ] Remoção de administradores e transferência de propriedade
- [ ] Paginação e busca no servidor
- [ ] Testes de componentes
- [ ] Backend próprio em Node.js
- [ ] Implementar cadastro de categorias

## Autor

Yuri Rangel
