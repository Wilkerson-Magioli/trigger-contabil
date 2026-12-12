## 👨‍🎓 Autor

**Wilkerson Magioli**  

Curso de Análise e Desenvolvimento de Sistemas — UNISENAC - Pelotas-RS

Projeto de Desenvolvimento II 

# 🧾 Trigger Contábil

Plataforma web **SaaS multi-tenant** para centralizar a gestão de escritórios contábeis. O sistema reúne clientes, tarefas, prazos, documentos, arquivos, lançamentos financeiros, notificações, comunicados, relatórios e administração comercial em um único ambiente.

O Trigger Contábil foi desenvolvido no **Projeto de Desenvolvimento II (PD2)** do curso de Análise e Desenvolvimento de Sistemas do Senac.

## 📑 Sumário

- [Visão geral](#-visão-geral)
- [Principais funcionalidades](#-principais-funcionalidades)
- [Perfis de acesso](#-perfis-de-acesso)
- [Arquitetura e tecnologias](#arquitetura-e-tecnologias)
  - [Diagramas do sistema](#diagramas-do-sistema)
- [Estrutura do repositório](#-estrutura-do-repositório)
- [Uso do sistema](#-uso-do-sistema)
- [Credenciais para avaliação](#-credenciais-para-avaliação)
- [Execução local](#-execução-local)
- [Variáveis de ambiente](#-variáveis-de-ambiente)
- [Testes e verificação](#-testes-e-verificação)
- [Segurança e isolamento](#-segurança-e-isolamento)
- [Implantação](#-implantação)
- [Documentação](#-documentação)
- [Depoimento e validação com usuário real](#-depoimento-e-validação-com-usuário-real)
- [Autor](#-autor)

## 🎯 Visão geral

O projeto atende três contextos distintos:

1. **Escritório contábil:** administração da equipe, dos clientes e da rotina operacional.
2. **Portal do cliente:** consulta de informações e troca protegida de documentos com o escritório.
3. **Administração SaaS:** gestão das organizações que utilizam a plataforma, seus planos e situações.

A aplicação adota uma arquitetura multi-tenant com banco compartilhado. Cada organização possui seu próprio contexto e os dados operacionais são isolados por `organizacaoId`.

## ✨ Principais funcionalidades

- Cadastro comercial de novos escritórios e período de demonstração.
- Administração global de organizações, planos, assinaturas e status.
- Autenticação separada para funcionários, clientes e administrador SaaS.
- Controle de acesso por papéis: administrador, contador e assistente.
- Cadastro e manutenção de clientes, com apoio à consulta de CNPJ.
- Gestão de tarefas em quadro Kanban.
- Envio, recebimento, consulta e download protegido de documentos.
- Página de arquivos com importação, envio e histórico de movimentações.
- Armazenamento persistente de objetos no Cloudflare R2.
- Controle de lançamentos financeiros, vencimentos e pagamentos.
- Notificações internas e comunicados segmentados.
- Dashboards e relatórios com filtros, gráficos e exportação para Excel.
- Portal restrito para clientes do escritório.
- Recuperação e redefinição segura de senha.
- Auditoria das operações administrativas da plataforma SaaS.
- Interface responsiva para computadores e dispositivos móveis.

## 👥 Perfis de acesso

| Área | Perfil | Principais permissões |
|---|---|---|
| Escritório | Administrador | Acesso completo aos módulos e à gestão de usuários |
| Escritório | Contador | Operações contábeis, financeiras, documentos e relatórios |
| Escritório | Assistente | Clientes, tarefas, documentos, notificações e arquivos |
| Portal | Cliente | Perfil, documentos, notificações e comunicados próprios |
| Plataforma | Administrador SaaS | Organizações, planos, status, indicadores e auditoria |

<a name="arquitetura-e-tecnologias"></a>
## 🏗️ Arquitetura e tecnologias

### Diagrama de arquitetura

```mermaid
flowchart LR
    U[Usuários] --> F[Frontend Next.js 16<br/>Vercel]
    F --> A[API REST Express 5<br/>Render]
    A --> P[Prisma ORM]
    P --> N[(PostgreSQL<br/>Neon)]
    A --> R[(Cloudflare R2<br/>Arquivos)]
    A --> C[Serviço de consulta de CNPJ]
    A -. opcional .-> E[Serviço SMTP de e-mail]
```

A implantação oficial utiliza o frontend na Vercel, a API no Render e o banco PostgreSQL gerenciado pela Neon. O Cloudflare R2 armazena os arquivos enviados pelo sistema.

> [!NOTE]
> A migração de MySQL/Aiven para PostgreSQL/Neon foi concluída em 12 de dezembro de 2026. O ambiente Aiven permanece apenas como contingência temporária durante o período de estabilização e não faz parte da arquitetura oficial atual.

<a name="diagramas-do-sistema"></a>
### 🗺️ Diagramas do sistema

Os diagramas apresentam, de forma complementar, as interações dos usuários com a plataforma e a estrutura relacional do banco de dados. As imagens são carregadas diretamente a partir do repositório.

#### Diagrama de casos de uso

![Diagrama de casos de uso do Trigger Contábil](documentacao/diagrama-casos-de-uso-pd2.png)

#### Diagrama entidade-relacionamento (ER)

![Diagrama entidade-relacionamento do Trigger Contábil](documentacao/diagrama-er-trigger-contabil.png)

### 🖥️ Frontend

- Next.js 16 e React 19
- TypeScript
- Tailwind CSS
- Recharts
- `@hello-pangea/dnd`
- Sonner e Lucide React

### ⚙️ Backend

- Node.js, Express 5 e TypeScript
- Prisma ORM
- PostgreSQL (Neon)
- JWT e bcrypt
- Zod
- Multer
- ExcelJS e Sharp
- AWS SDK para integração com Cloudflare R2
- Nodemailer

### ✅ Qualidade

- Vitest
- Supertest
- ESLint
- Compilação tipada do frontend e do backend

## 📁 Estrutura do repositório

```text
trigger-contabil/
├── trigger-contabil-front/       # Aplicação Next.js
│   ├── app/                      # Páginas e rotas da interface
│   ├── components/               # Componentes reutilizáveis
│   ├── hooks/                    # Hooks de autenticação
│   ├── services/                 # Comunicação com a API e permissões
│   └── types/                    # Tipos compartilhados no frontend
├── trigger-contabil-backend/     # API REST Express
│   ├── prisma/                   # Schema e migrações do banco
│   ├── src/
│   │   ├── config/               # Segurança, permissões, SaaS e e-mail
│   │   ├── context/              # Contexto multi-tenant
│   │   ├── controllers/          # Regras dos módulos
│   │   ├── middlewares/          # Autenticação, acesso, upload e limites
│   │   ├── routes/               # Endpoints da API
│   │   └── services/             # R2, e-mail, CNPJ e automações
│   └── tests/                    # Testes automatizados
├── documentacao/                 # Diagramas e materiais do projeto
└── README.md
```

## 📅 Uso do Sistema

Forma de uso do **Trigger Contábil — PD2**.

- **Repositório no GitHub:** <https://github.com/Wilkerson-Magioli/trigger-contabil>  

- **Apresentação Final:** <https://canva.link/yyhhdhz5umkt5cz>


### 🔗 Acesso ao sistema

- **Página inicial:** <https://trigger-contabil-front.vercel.app/>
- **Login do sistema e portal do cliente:** <https://trigger-contabil-front.vercel.app/login>
- **Administração SaaS:** <https://trigger-contabil-front.vercel.app/admin/login>

O sistema possui três áreas de acesso:

- **Funcionário:** área interna do escritório contábil.
- **Cliente:** portal restrito aos clientes do escritório.
- **Administrador SaaS:** administração comercial da plataforma Trigger Contábil.

## 🧪 Testar o Trigger Contábil

> [!IMPORTANT]
> O ambiente público destina-se exclusivamente à demonstração e à avaliação acadêmica do projeto. Utilize somente dados fictícios e não envie documentos ou informações pessoais reais.

### 🧪 Organização de demonstração como escritório de contabilidade Trigger Contábil

#### 👨‍💼 Contas de funcionários

| E-mail | Senha | Perfil |
|---|---|---|
| `mateus@trigger.com` | `Metropolis1268#$` | Administrador |
| `gabriela@trigger.com` | `Gabriela1268#$` | Contador |
| `kiko@trigger.com` | `Metropolis1268#$` | Assistente |
| `tauana@trigger.com` | `Metropolis1268#$` | Assistente |

#### 👤 Conta de cliente

| E-mail | Senha | Cliente |
|---|---|---|
| `ministeriopaovivo@gmail.com` | `Metropolis1268#$` | Ministério Pão Vivo |

### 🛡️ Administração SaaS

O acesso à Administração SaaS não possui credenciais públicas por motivos de segurança. Esse perfil tem privilégios globais sobre organizações, planos, assinaturas, indicadores e auditorias da plataforma. Quando necessário para avaliação acadêmica, as credenciais são fornecidas diretamente ao avaliador por um canal privado.

## 💻 Execução local

### 📋 Pré-requisitos

- Node.js 20 ou superior
- npm
- PostgreSQL 15 ou superior, local ou gerenciado
- Git

### 1️⃣ Clonar o repositório

```bash
git clone https://github.com/Wilkerson-Magioli/trigger-contabil.git
cd trigger-contabil
```

### 2️⃣ Configurar e iniciar o backend

```bash
cd trigger-contabil-backend
npm install
```

Crie o arquivo `.env` com base nas variáveis descritas na seção seguinte. Depois, prepare o banco e inicie a API:

```bash
npx prisma generate
npx prisma migrate dev
npm run dev
```

A API local utiliza, por padrão, `http://localhost:3000`.

### 3️⃣ Configurar e iniciar o frontend

Em outro terminal:

```bash
cd trigger-contabil-front
npm install
```

Crie o arquivo `.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:3000
```

Inicie a interface:

```bash
npm run dev
```

A aplicação ficará disponível em [http://localhost:3001](http://localhost:3001).

## 🔧 Variáveis de ambiente

Não versionar arquivos `.env` nem credenciais reais.

### 🖥️ Frontend

| Variável | Descrição |
|---|---|
| `NEXT_PUBLIC_API_URL` | Endereço público da API |

### ⚙️ Backend — essenciais

| Variável | Descrição | Exemplo local |
|---|---|---|
| `DATABASE_URL` | Conexão PostgreSQL utilizada pelo Prisma | `postgresql://usuario:senha@localhost:5432/trigger_contabil?schema=public` |
| `JWT_SECRET` | Chave de assinatura com no mínimo 32 caracteres | Defina uma chave local segura |
| `JWT_EXPIRES_IN` | Duração do token | `1d` |
| `FRONTEND_URL` | Origem autorizada no CORS | `http://localhost:3001` |
| `PORT` | Porta da API | `3000` |
| `INITIAL_ORG_SLUG` | Organização padrão no login, quando aplicável | `trigger-contabil` |
| `PASSWORD_RESET_URL` | URL da tela de redefinição de senha | `http://localhost:3001` |

### ☁️ Backend — armazenamento

Para desenvolvimento, pode-se utilizar `STORAGE_PROVIDER=local`. Em produção, a aplicação exige R2.

| Variável | Descrição |
|---|---|
| `STORAGE_PROVIDER` | Provedor de arquivos: `local` ou `r2` |
| `R2_ACCOUNT_ID` | Identificador da conta Cloudflare |
| `R2_ACCESS_KEY_ID` | Chave de acesso do R2 |
| `R2_SECRET_ACCESS_KEY` | Segredo da chave do R2 |
| `R2_BUCKET` | Nome do bucket |

Consulte também [`trigger-contabil-backend/R2_SETUP.md`](trigger-contabil-backend/R2_SETUP.md).

### ✉️ Backend — e-mail

| Variável | Descrição |
|---|---|
| `EMAIL_ENABLED` | Habilita o envio de e-mails |
| `MAIL_DISABLED` | Desabilita explicitamente o serviço de e-mail |
| `MAIL_HOST` | Servidor SMTP |
| `MAIL_PORT` | Porta SMTP |
| `MAIL_USER` | Usuário SMTP |
| `MAIL_PASS` | Senha SMTP |
| `MAIL_FROM` | Remetente das mensagens |
| `ALLOW_EMAIL_IN_PRODUCTION` | Confirma explicitamente o envio em produção |

> [!NOTE]
> No ambiente oficial, o envio de e-mails está temporariamente desabilitado. A recuperação por e-mail depende da configuração de um provedor SMTP ativo.

## 🧪 Testes e verificação

### ⚙️ Backend

Para executar a suíte automatizada:

```bash
cd trigger-contabil-backend
npm test
```

Para verificar também a compilação TypeScript:

```bash
npm run build
```

Durante o desenvolvimento, os testes podem ser executados continuamente:

```bash
npm run test:watch
```

A suíte utiliza **Vitest** e **Supertest** e cobre os seguintes aspectos:

- autenticação e validação de credenciais;
- níveis de acesso de administrador, contador, assistente e cliente;
- isolamento dos dados entre organizações;
- proteção das rotas e dos arquivos do portal do cliente;
- cadastro e gerenciamento de tarefas;
- lançamentos e resumos financeiros;
- relatórios e exportação para Excel;
- documentos, importações e automações;
- cadastro de organizações SaaS;
- recuperação e redefinição segura de senha.

#### Resultado da última execução

Execução realizada em **12 de dezembro de 2026**, após a migração para PostgreSQL/Neon:

| Métrica | Resultado |
|---|---|
| Arquivos de teste | 10 aprovados |
| Testes executados | 43 |
| Testes aprovados | 43 |
| Testes com falha | 0 |
| Taxa de aprovação | 100% |
| Ferramenta | Vitest 4.1.11 |

```text
Test Files  10 passed (10)
Tests       43 passed (43)
```

### 🖥️ Frontend

Para verificar a compilação e a validação dos tipos do frontend:

```bash
cd trigger-contabil-front
npm run build
```

## 🔒 Segurança e isolamento

### 🔐 Autenticação e controle de acesso

- As senhas são armazenadas utilizando hash bcrypt.
- A aplicação exige senhas fortes e permite marcar credenciais provisórias para alteração obrigatória no primeiro acesso.
- As sessões são protegidas por JWT.
- O backend valida o tipo de usuário e o nível de acesso antes de permitir operações protegidas.
- As tentativas de autenticação e recuperação de senha são limitadas.
- A recuperação de senha utiliza tokens de uso único, com expiração, e armazena somente o hash do token.
- Downloads exigem autenticação e os arquivos armazenados no Cloudflare R2 são disponibilizados por URLs temporárias.

### 🏢 Isolamento entre organizações

O Trigger Contábil utiliza uma arquitetura **SaaS multi-tenant com banco de dados compartilhado**. Os registros das organizações permanecem no mesmo banco PostgreSQL, mas as entidades operacionais possuem o campo `organizacaoId`, que identifica a qual escritório cada registro pertence.

O isolamento é aplicado em diferentes camadas:

1. **Identificação da organização na autenticação:** após o login, o JWT contém o `organizacaoId` do usuário. O middleware valida o token, verifica se a organização está ativa e impede o acesso de organizações suspensas, canceladas ou com período de teste expirado.

2. **Contexto por requisição:** o backend utiliza `AsyncLocalStorage` para manter o `organizacaoId` durante toda a requisição, sem compartilhar o contexto entre usuários atendidos simultaneamente.

3. **Filtro automático no Prisma:** uma extensão do Prisma acrescenta o `organizacaoId` às consultas, alterações e exclusões dos modelos multi-tenant. Nas inclusões, o identificador da organização é definido pelo servidor, impedindo que o cliente escolha ou substitua esse valor.

4. **Validação de relacionamentos:** antes de relacionar tarefas, documentos, arquivos ou lançamentos financeiros a clientes e funcionários, o backend confirma que os registros pertencem à mesma organização autenticada.

5. **Restrições no banco:** as tabelas operacionais possuem chaves estrangeiras e índices por `organizacaoId`. Dados como CNPJ e CPF são únicos dentro de cada organização, permitindo que escritórios diferentes cadastrem o mesmo cliente sem compartilhar seus registros.

6. **Uploads e downloads:** após o processamento de arquivos, o contexto da organização é restaurado antes da execução das regras de negócio. Downloads do portal também verificam se o arquivo pertence ao cliente e à organização autenticados.

7. **Modelos globais separados:** informações administrativas da plataforma, como organizações e configurações globais, não recebem o mesmo filtro automático e são acessíveis somente pelas rotas protegidas da Administração SaaS.

### ✅ Verificação automatizada do isolamento

A suíte automatizada verifica, entre outros comportamentos:

- inclusão automática do `organizacaoId` em leituras, alterações e exclusões;
- impedimento da substituição manual do tenant durante a criação de dados;
- preservação do contexto após middlewares de upload;
- bloqueio do acesso de clientes a registros de outras contas;
- bloqueio da exclusão e do download de documentos de outro cliente;
- separação entre rotas de funcionários e do portal do cliente.

Além do isolamento multi-tenant, o sistema possui validação de arquivos, limite de tamanho de uploads, configuração de CORS, cabeçalhos HTTP de segurança e validação das configurações obrigatórias durante a inicialização em produção.

## 🚀 Implantação

| Camada | Serviço |
|---|---|
| Frontend | Vercel |
| Backend | Render |
| Banco PostgreSQL | Neon |
| Arquivos | Cloudflare R2 |

O frontend e o backend são implantados separadamente. O projeto da Vercel usa `trigger-contabil-front` como diretório raiz e se comunica com a API publicada no Render. O serviço do Render usa `trigger-contabil-backend` como diretório raiz, executa as migrações Prisma com tentativas automáticas e inicia a API. As URLs, segredos e credenciais de infraestrutura devem ser configurados diretamente nos respectivos provedores.

### Ambiente oficial

| Recurso | Endereço |
|---|---|
| Sistema | <https://trigger-contabil-front.vercel.app> |
| Login | <https://trigger-contabil-front.vercel.app/login> |
| Administração SaaS | <https://trigger-contabil-front.vercel.app/admin/login> |
| API | <https://trigger-contabil-backend-neon-test.onrender.com> |

## 📚 Documentação

- [Diagrama de casos de uso](documentacao/diagrama-casos-de-uso-pd2.png)
- [Diagrama de entidade-relacionamento (ER)](documentacao/diagrama-er-trigger-contabil.png)
- [Configuração do Cloudflare R2](trigger-contabil-backend/R2_SETUP.md)
- O schema relacional e as migrações estão em [`trigger-contabil-backend/prisma`](trigger-contabil-backend/prisma).
- Os testes automatizados estão em [`trigger-contabil-backend/tests`](trigger-contabil-backend/tests).

## 🤝 Depoimento e validação com usuário real

### 🏢 Escritório de contabilidade — Pivvo Contábil

**Depoimento do empresário (dono do escritório)**

> O sistema nos chamou bastante atenção porque vai justamente ao encontro de algumas dificuldades que temos no dia a dia do escritório. Uma delas é conseguir centralizar as informações dos clientes e acompanhar todas as demandas, principalmente tarefas, prazos e obrigações. Pelo que conseguimos testar, a plataforma atende muito bem essa necessidade e deixa tudo mais organizado e fácil de acompanhar.
>
> Também gostamos bastante da ideia de ter tudo em um só lugar, desde o cadastro dos clientes até a troca de documentos e abertura de chamados. São coisas que fazem parte da nossa rotina e que, quando não estão bem organizadas, acabam tomando bastante tempo. Mesmo tendo feito apenas alguns testes, deu para ver que o sistema tem bastante potencial para facilitar nosso trabalho e melhorar a forma como atendemos os clientes.

### 📷 Registro da apresentação e avaliação

![Apresentação do Trigger Contábil no escritório Pivvo Contábil](documentacao/validacao-pivvo/apresentacao-trigger-contabil.jpeg)

*Apresentação do Trigger Contábil no escritório Pivvo Contábil.*

![Avaliação do Trigger Contábil por usuário real da Pivvo Contábil](documentacao/validacao-pivvo/avaliacao-sistema.jpeg)

*Avaliação do sistema por usuário real da Pivvo Contábil.*


