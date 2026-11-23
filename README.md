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
- [Arquitetura e tecnologias](#-arquitetura-e-tecnologias)
  - [Diagramas do sistema](#-diagramas-do-sistema)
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

## 🏗️ Arquitetura e tecnologias

```mermaid
flowchart LR
    U[Usuários] --> F[Frontend Next.js]
    F --> A[API REST Express]
    A --> P[Prisma ORM]
    P --> M[(MySQL / Aiven)]
    A --> R[(Cloudflare R2)]
    A --> C[Serviço de consulta de CNPJ]
    A --> E[Serviço de e-mail]
```

## 💻 Execução local

### 📋 Pré-requisitos

- Node.js 20 ou superior
- npm
- MySQL 8 ou serviço MySQL compatível
- Git

### 1️⃣ Clonar o repositório

```bash
git clone https://gitlab.com/senac-projetos-de-desenvolvimento/2026-1-wilkerson/trigger-contabil.git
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
| `DATABASE_URL` | Conexão MySQL utilizada pelo Prisma | `mysql://usuario:senha@localhost:3306/trigger_contabil` |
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

## 🧪 Testes e verificação

### ⚙️ Backend

```bash
cd trigger-contabil-backend
npm test
npm run build
```

Para acompanhar os testes durante o desenvolvimento:

```bash
npm run test:watch
```

A suíte cobre autenticação, níveis de acesso, isolamento entre organizações, tarefas, financeiro, relatórios, documentos, automações e recuperação de senha.

### 🖥️ Frontend

```bash
cd trigger-contabil-front
npm run build
```

## 🔒 Segurança e isolamento

- Senhas armazenadas com hash bcrypt.
- Política de senha forte e alteração de credenciais provisórias.
- Sessões protegidas por JWT.
- Limitação de tentativas de login e recuperação de senha.
- Recuperação com token de uso único, expiração e armazenamento somente do hash.
- Controle de acesso no backend por tipo de usuário e papel.
- Contexto de organização propagado até o Prisma.
- Filtro automático de `organizacaoId` nas entidades multi-tenant.
- Downloads autenticados e URLs temporárias para objetos armazenados no R2.
- Validação de arquivos, tamanho de uploads, CORS e cabeçalhos HTTP de segurança.
- Validação das configurações obrigatórias na inicialização em produção.

## 🚀 Implantação

| Camada | Serviço |
|---|---|
| Frontend | Vercel |
| Backend | Render |
| Banco MySQL | Aiven |
| Arquivos | Cloudflare R2 |

O frontend e o backend são implantados separadamente. As URLs, segredos e credenciais de infraestrutura devem ser configurados diretamente nos respectivos provedores.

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


