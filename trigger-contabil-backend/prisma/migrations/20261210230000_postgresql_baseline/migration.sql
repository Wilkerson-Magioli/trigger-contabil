-- CreateEnum
CREATE TYPE "TipoAcesso" AS ENUM ('FUNCIONARIO', 'CLIENTE');

-- CreateEnum
CREATE TYPE "NivelAcesso" AS ENUM ('ADMINISTRADOR', 'CONTADOR', 'ASSISTENTE');

-- CreateEnum
CREATE TYPE "StatusCliente" AS ENUM ('ATIVO', 'INATIVO');

-- CreateEnum
CREATE TYPE "StatusTarefa" AS ENUM ('A_FAZER', 'EM_ANDAMENTO', 'CONCLUIDO');

-- CreateEnum
CREATE TYPE "PrioridadeTarefa" AS ENUM ('BAIXA', 'MEDIA', 'ALTA', 'URGENTE');

-- CreateEnum
CREATE TYPE "StatusDocumento" AS ENUM ('PENDENTE', 'ENVIADO', 'ATRASADO', 'ANALISADO', 'APROVADO', 'RECUSADO');

-- CreateEnum
CREATE TYPE "TipoDocumento" AS ENUM ('ENVIADO_PELO_CLIENTE', 'ENVIADO_PARA_CLIENTE', 'INTERNO');

-- CreateEnum
CREATE TYPE "StatusFinanceiro" AS ENUM ('RECEBIDO', 'A_RECEBER', 'ATRASADO', 'CANCELADO');

-- CreateEnum
CREATE TYPE "TipoNotificacao" AS ENUM ('PRAZO', 'FINANCEIRO', 'SISTEMA', 'DOCUMENTO', 'TAREFA');

-- CreateEnum
CREATE TYPE "PublicoComunicado" AS ENUM ('TODOS_CLIENTES', 'PESSOA_FISICA', 'EMPRESAS');

-- CreateEnum
CREATE TYPE "StatusComunicado" AS ENUM ('RASCUNHO', 'ENVIADO');

-- CreateEnum
CREATE TYPE "StatusImportacao" AS ENUM ('PROCESSANDO', 'CONCLUIDO', 'ERRO');

-- CreateEnum
CREATE TYPE "TipoImportacao" AS ENUM ('CLIENTES', 'DOCUMENTOS', 'FINANCEIRO', 'OUTROS');

-- CreateEnum
CREATE TYPE "TipoOrganizacao" AS ENUM ('DEMONSTRACAO', 'CLIENTE');

-- CreateEnum
CREATE TYPE "StatusOrganizacao" AS ENUM ('TESTE', 'ATIVA', 'SUSPENSA', 'CANCELADA');

-- CreateEnum
CREATE TYPE "PlanoSaas" AS ENUM ('DEMONSTRACAO', 'ESSENCIAL', 'PROFISSIONAL');

-- CreateEnum
CREATE TYPE "StatusAssinatura" AS ENUM ('TESTE', 'ATIVA', 'INADIMPLENTE', 'CANCELADA');

-- CreateEnum
CREATE TYPE "StatusFatura" AS ENUM ('PENDENTE', 'PAGA', 'VENCIDA', 'CANCELADA');

-- CreateTable
CREATE TABLE "Usuario" (
    "id" SERIAL NOT NULL,
    "nome" TEXT NOT NULL,
    "dataNascimento" TIMESTAMP(3),
    "cfc" TEXT,
    "email" TEXT NOT NULL,
    "senha" TEXT NOT NULL,
    "tipoAcesso" "TipoAcesso" NOT NULL,
    "nivelAcesso" "NivelAcesso",
    "senhaPrecisaAlterar" BOOLEAN NOT NULL DEFAULT false,
    "adminPlataforma" BOOLEAN NOT NULL DEFAULT false,
    "ativo" BOOLEAN NOT NULL DEFAULT true,
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "atualizadoEm" TIMESTAMP(3) NOT NULL,
    "organizacaoId" INTEGER NOT NULL,

    CONSTRAINT "Usuario_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Organizacao" (
    "id" SERIAL NOT NULL,
    "nome" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "ativo" BOOLEAN NOT NULL DEFAULT true,
    "tipo" "TipoOrganizacao" NOT NULL DEFAULT 'CLIENTE',
    "status" "StatusOrganizacao" NOT NULL DEFAULT 'TESTE',
    "plano" "PlanoSaas" NOT NULL DEFAULT 'ESSENCIAL',
    "testeAte" TIMESTAMP(3),
    "limiteUsuarios" INTEGER NOT NULL DEFAULT 3,
    "limiteClientes" INTEGER NOT NULL DEFAULT 50,
    "documento" TEXT,
    "emailCobranca" TEXT,
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "atualizadoEm" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Organizacao_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AssinaturaSaas" (
    "id" SERIAL NOT NULL,
    "organizacaoId" INTEGER NOT NULL,
    "plano" "PlanoSaas" NOT NULL,
    "status" "StatusAssinatura" NOT NULL DEFAULT 'TESTE',
    "inicioTeste" TIMESTAMP(3),
    "fimTeste" TIMESTAMP(3),
    "proximaCobranca" TIMESTAMP(3),
    "valorMensal" DECIMAL(10,2) NOT NULL,
    "referenciaGateway" TEXT,
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "atualizadoEm" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AssinaturaSaas_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "FaturaSaas" (
    "id" SERIAL NOT NULL,
    "organizacaoId" INTEGER NOT NULL,
    "descricao" TEXT NOT NULL,
    "valor" DECIMAL(10,2) NOT NULL,
    "status" "StatusFatura" NOT NULL DEFAULT 'PENDENTE',
    "vencimento" TIMESTAMP(3) NOT NULL,
    "pagoEm" TIMESTAMP(3),
    "referenciaGateway" TEXT,
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "atualizadoEm" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "FaturaSaas_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AuditoriaSaas" (
    "id" SERIAL NOT NULL,
    "organizacaoId" INTEGER,
    "usuarioId" INTEGER,
    "acao" TEXT NOT NULL,
    "entidade" TEXT NOT NULL,
    "entidadeId" TEXT,
    "detalhes" JSONB,
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AuditoriaSaas_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AdministradorPlataforma" (
    "id" SERIAL NOT NULL,
    "nome" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "senha" TEXT NOT NULL,
    "ativo" BOOLEAN NOT NULL DEFAULT true,
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "atualizadoEm" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AdministradorPlataforma_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TokenRecuperacaoSenha" (
    "id" SERIAL NOT NULL,
    "tokenHash" TEXT NOT NULL,
    "expiraEm" TIMESTAMP(3) NOT NULL,
    "usadoEm" TIMESTAMP(3),
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "usuarioId" INTEGER NOT NULL,

    CONSTRAINT "TokenRecuperacaoSenha_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Cliente" (
    "id" SERIAL NOT NULL,
    "nome" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "telefone" TEXT,
    "cnpj" TEXT,
    "cpf" TEXT,
    "razaoSocial" TEXT,
    "nomeFantasia" TEXT,
    "atividadePrincipal" TEXT,
    "naturezaJuridica" TEXT,
    "porte" TEXT,
    "situacaoCadastral" TEXT,
    "dataSituacao" TIMESTAMP(3),
    "cep" TEXT,
    "logradouro" TEXT,
    "numero" TEXT,
    "complemento" TEXT,
    "bairro" TEXT,
    "municipio" TEXT,
    "estado" TEXT,
    "nicho" TEXT,
    "regimeTributario" TEXT,
    "status" "StatusCliente" NOT NULL DEFAULT 'ATIVO',
    "usuarioId" INTEGER,
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "atualizadoEm" TIMESTAMP(3) NOT NULL,
    "organizacaoId" INTEGER NOT NULL,

    CONSTRAINT "Cliente_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Tarefa" (
    "id" SERIAL NOT NULL,
    "titulo" TEXT NOT NULL,
    "descricao" TEXT,
    "status" "StatusTarefa" NOT NULL DEFAULT 'A_FAZER',
    "prioridade" "PrioridadeTarefa" NOT NULL DEFAULT 'MEDIA',
    "dataLimite" TIMESTAMP(3),
    "clienteId" INTEGER,
    "criadoPorId" INTEGER NOT NULL,
    "responsavelId" INTEGER,
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "atualizadoEm" TIMESTAMP(3) NOT NULL,
    "organizacaoId" INTEGER NOT NULL,

    CONSTRAINT "Tarefa_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Documento" (
    "id" SERIAL NOT NULL,
    "nome" TEXT NOT NULL,
    "arquivo" TEXT NOT NULL,
    "tipo" "TipoDocumento" NOT NULL DEFAULT 'INTERNO',
    "status" TEXT NOT NULL DEFAULT 'PENDENTE',
    "vencimento" TIMESTAMP(3),
    "clienteId" INTEGER NOT NULL,
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "atualizadoEm" TIMESTAMP(3) NOT NULL,
    "organizacaoId" INTEGER NOT NULL,

    CONSTRAINT "Documento_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Financeiro" (
    "id" SERIAL NOT NULL,
    "descricao" TEXT NOT NULL,
    "documento" TEXT,
    "valor" DECIMAL(10,2) NOT NULL,
    "vencimento" TIMESTAMP(3) NOT NULL,
    "pagamento" TIMESTAMP(3),
    "status" "StatusFinanceiro" NOT NULL DEFAULT 'A_RECEBER',
    "clienteId" INTEGER NOT NULL,
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "atualizadoEm" TIMESTAMP(3) NOT NULL,
    "organizacaoId" INTEGER NOT NULL,

    CONSTRAINT "Financeiro_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Notificacao" (
    "id" SERIAL NOT NULL,
    "tipo" "TipoNotificacao" NOT NULL,
    "mensagem" TEXT NOT NULL,
    "emailDestino" TEXT,
    "lida" BOOLEAN NOT NULL DEFAULT false,
    "enviadaEmail" BOOLEAN NOT NULL DEFAULT false,
    "usuarioId" INTEGER,
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "organizacaoId" INTEGER NOT NULL,

    CONSTRAINT "Notificacao_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Comunicado" (
    "id" SERIAL NOT NULL,
    "titulo" TEXT NOT NULL,
    "mensagem" TEXT NOT NULL,
    "publico" "PublicoComunicado" NOT NULL DEFAULT 'TODOS_CLIENTES',
    "status" "StatusComunicado" NOT NULL DEFAULT 'RASCUNHO',
    "criadoPorId" INTEGER NOT NULL,
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "enviadoEm" TIMESTAMP(3),
    "organizacaoId" INTEGER NOT NULL,

    CONSTRAINT "Comunicado_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Importacao" (
    "id" SERIAL NOT NULL,
    "nomeArquivo" TEXT NOT NULL,
    "caminho" TEXT NOT NULL,
    "tipo" "TipoImportacao" NOT NULL DEFAULT 'OUTROS',
    "status" "StatusImportacao" NOT NULL DEFAULT 'PROCESSANDO',
    "erro" TEXT,
    "origem" TEXT,
    "clienteId" INTEGER,
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "organizacaoId" INTEGER NOT NULL,

    CONSTRAINT "Importacao_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Usuario_email_key" ON "Usuario"("email");

-- CreateIndex
CREATE INDEX "Usuario_organizacaoId_idx" ON "Usuario"("organizacaoId");

-- CreateIndex
CREATE UNIQUE INDEX "Organizacao_slug_key" ON "Organizacao"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "AssinaturaSaas_organizacaoId_key" ON "AssinaturaSaas"("organizacaoId");

-- CreateIndex
CREATE INDEX "FaturaSaas_organizacaoId_status_idx" ON "FaturaSaas"("organizacaoId", "status");

-- CreateIndex
CREATE INDEX "AuditoriaSaas_organizacaoId_criadoEm_idx" ON "AuditoriaSaas"("organizacaoId", "criadoEm");

-- CreateIndex
CREATE UNIQUE INDEX "AdministradorPlataforma_email_key" ON "AdministradorPlataforma"("email");

-- CreateIndex
CREATE UNIQUE INDEX "TokenRecuperacaoSenha_tokenHash_key" ON "TokenRecuperacaoSenha"("tokenHash");

-- CreateIndex
CREATE INDEX "TokenRecuperacaoSenha_usuarioId_usadoEm_idx" ON "TokenRecuperacaoSenha"("usuarioId", "usadoEm");

-- CreateIndex
CREATE INDEX "TokenRecuperacaoSenha_expiraEm_idx" ON "TokenRecuperacaoSenha"("expiraEm");

-- CreateIndex
CREATE UNIQUE INDEX "Cliente_usuarioId_key" ON "Cliente"("usuarioId");

-- CreateIndex
CREATE INDEX "Cliente_organizacaoId_idx" ON "Cliente"("organizacaoId");

-- CreateIndex
CREATE UNIQUE INDEX "Cliente_organizacaoId_cnpj_key" ON "Cliente"("organizacaoId", "cnpj");

-- CreateIndex
CREATE UNIQUE INDEX "Cliente_organizacaoId_cpf_key" ON "Cliente"("organizacaoId", "cpf");

-- CreateIndex
CREATE INDEX "Tarefa_organizacaoId_idx" ON "Tarefa"("organizacaoId");

-- CreateIndex
CREATE INDEX "Documento_organizacaoId_idx" ON "Documento"("organizacaoId");

-- CreateIndex
CREATE INDEX "Financeiro_organizacaoId_idx" ON "Financeiro"("organizacaoId");

-- CreateIndex
CREATE INDEX "Notificacao_organizacaoId_idx" ON "Notificacao"("organizacaoId");

-- CreateIndex
CREATE INDEX "Comunicado_organizacaoId_idx" ON "Comunicado"("organizacaoId");

-- CreateIndex
CREATE INDEX "Importacao_organizacaoId_idx" ON "Importacao"("organizacaoId");

-- AddForeignKey
ALTER TABLE "Usuario" ADD CONSTRAINT "Usuario_organizacaoId_fkey" FOREIGN KEY ("organizacaoId") REFERENCES "Organizacao"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AssinaturaSaas" ADD CONSTRAINT "AssinaturaSaas_organizacaoId_fkey" FOREIGN KEY ("organizacaoId") REFERENCES "Organizacao"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FaturaSaas" ADD CONSTRAINT "FaturaSaas_organizacaoId_fkey" FOREIGN KEY ("organizacaoId") REFERENCES "Organizacao"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AuditoriaSaas" ADD CONSTRAINT "AuditoriaSaas_organizacaoId_fkey" FOREIGN KEY ("organizacaoId") REFERENCES "Organizacao"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AuditoriaSaas" ADD CONSTRAINT "AuditoriaSaas_usuarioId_fkey" FOREIGN KEY ("usuarioId") REFERENCES "Usuario"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TokenRecuperacaoSenha" ADD CONSTRAINT "TokenRecuperacaoSenha_usuarioId_fkey" FOREIGN KEY ("usuarioId") REFERENCES "Usuario"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Cliente" ADD CONSTRAINT "Cliente_organizacaoId_fkey" FOREIGN KEY ("organizacaoId") REFERENCES "Organizacao"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Cliente" ADD CONSTRAINT "Cliente_usuarioId_fkey" FOREIGN KEY ("usuarioId") REFERENCES "Usuario"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Tarefa" ADD CONSTRAINT "Tarefa_organizacaoId_fkey" FOREIGN KEY ("organizacaoId") REFERENCES "Organizacao"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Tarefa" ADD CONSTRAINT "Tarefa_clienteId_fkey" FOREIGN KEY ("clienteId") REFERENCES "Cliente"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Tarefa" ADD CONSTRAINT "Tarefa_criadoPorId_fkey" FOREIGN KEY ("criadoPorId") REFERENCES "Usuario"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Tarefa" ADD CONSTRAINT "Tarefa_responsavelId_fkey" FOREIGN KEY ("responsavelId") REFERENCES "Usuario"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Documento" ADD CONSTRAINT "Documento_clienteId_fkey" FOREIGN KEY ("clienteId") REFERENCES "Cliente"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Documento" ADD CONSTRAINT "Documento_organizacaoId_fkey" FOREIGN KEY ("organizacaoId") REFERENCES "Organizacao"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Financeiro" ADD CONSTRAINT "Financeiro_organizacaoId_fkey" FOREIGN KEY ("organizacaoId") REFERENCES "Organizacao"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Financeiro" ADD CONSTRAINT "Financeiro_clienteId_fkey" FOREIGN KEY ("clienteId") REFERENCES "Cliente"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Notificacao" ADD CONSTRAINT "Notificacao_organizacaoId_fkey" FOREIGN KEY ("organizacaoId") REFERENCES "Organizacao"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Notificacao" ADD CONSTRAINT "Notificacao_usuarioId_fkey" FOREIGN KEY ("usuarioId") REFERENCES "Usuario"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Comunicado" ADD CONSTRAINT "Comunicado_organizacaoId_fkey" FOREIGN KEY ("organizacaoId") REFERENCES "Organizacao"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Comunicado" ADD CONSTRAINT "Comunicado_criadoPorId_fkey" FOREIGN KEY ("criadoPorId") REFERENCES "Usuario"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Importacao" ADD CONSTRAINT "Importacao_organizacaoId_fkey" FOREIGN KEY ("organizacaoId") REFERENCES "Organizacao"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Importacao" ADD CONSTRAINT "Importacao_clienteId_fkey" FOREIGN KEY ("clienteId") REFERENCES "Cliente"("id") ON DELETE SET NULL ON UPDATE CASCADE;
