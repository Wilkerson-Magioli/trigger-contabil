ALTER TABLE `Organizacao`
  ADD COLUMN `tipo` ENUM('DEMONSTRACAO', 'CLIENTE') NOT NULL DEFAULT 'CLIENTE',
  ADD COLUMN `status` ENUM('TESTE', 'ATIVA', 'SUSPENSA', 'CANCELADA') NOT NULL DEFAULT 'TESTE',
  ADD COLUMN `plano` ENUM('DEMONSTRACAO', 'ESSENCIAL', 'PROFISSIONAL') NOT NULL DEFAULT 'ESSENCIAL',
  ADD COLUMN `testeAte` DATETIME(3) NULL,
  ADD COLUMN `limiteUsuarios` INTEGER NOT NULL DEFAULT 3,
  ADD COLUMN `limiteClientes` INTEGER NOT NULL DEFAULT 50,
  ADD COLUMN `documento` VARCHAR(191) NULL,
  ADD COLUMN `emailCobranca` VARCHAR(191) NULL;

ALTER TABLE `Usuario` ADD COLUMN `adminPlataforma` BOOLEAN NOT NULL DEFAULT false;

CREATE TABLE `AssinaturaSaas` (
  `id` INTEGER NOT NULL AUTO_INCREMENT,
  `organizacaoId` INTEGER NOT NULL,
  `plano` ENUM('DEMONSTRACAO', 'ESSENCIAL', 'PROFISSIONAL') NOT NULL,
  `status` ENUM('TESTE', 'ATIVA', 'INADIMPLENTE', 'CANCELADA') NOT NULL DEFAULT 'TESTE',
  `inicioTeste` DATETIME(3) NULL,
  `fimTeste` DATETIME(3) NULL,
  `proximaCobranca` DATETIME(3) NULL,
  `valorMensal` DECIMAL(10,2) NOT NULL,
  `referenciaGateway` VARCHAR(191) NULL,
  `criadoEm` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `atualizadoEm` DATETIME(3) NOT NULL,
  UNIQUE INDEX `AssinaturaSaas_organizacaoId_key`(`organizacaoId`),
  PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE `FaturaSaas` (
  `id` INTEGER NOT NULL AUTO_INCREMENT,
  `organizacaoId` INTEGER NOT NULL,
  `descricao` VARCHAR(191) NOT NULL,
  `valor` DECIMAL(10,2) NOT NULL,
  `status` ENUM('PENDENTE', 'PAGA', 'VENCIDA', 'CANCELADA') NOT NULL DEFAULT 'PENDENTE',
  `vencimento` DATETIME(3) NOT NULL,
  `pagoEm` DATETIME(3) NULL,
  `referenciaGateway` VARCHAR(191) NULL,
  `criadoEm` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `atualizadoEm` DATETIME(3) NOT NULL,
  INDEX `FaturaSaas_organizacaoId_status_idx`(`organizacaoId`, `status`),
  PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE `AuditoriaSaas` (
  `id` INTEGER NOT NULL AUTO_INCREMENT,
  `organizacaoId` INTEGER NULL,
  `usuarioId` INTEGER NULL,
  `acao` VARCHAR(191) NOT NULL,
  `entidade` VARCHAR(191) NOT NULL,
  `entidadeId` VARCHAR(191) NULL,
  `detalhes` JSON NULL,
  `criadoEm` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  INDEX `AuditoriaSaas_organizacaoId_criadoEm_idx`(`organizacaoId`, `criadoEm`),
  PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

ALTER TABLE `AssinaturaSaas` ADD CONSTRAINT `AssinaturaSaas_organizacaoId_fkey` FOREIGN KEY (`organizacaoId`) REFERENCES `Organizacao`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE `FaturaSaas` ADD CONSTRAINT `FaturaSaas_organizacaoId_fkey` FOREIGN KEY (`organizacaoId`) REFERENCES `Organizacao`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE `AuditoriaSaas` ADD CONSTRAINT `AuditoriaSaas_organizacaoId_fkey` FOREIGN KEY (`organizacaoId`) REFERENCES `Organizacao`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE `AuditoriaSaas` ADD CONSTRAINT `AuditoriaSaas_usuarioId_fkey` FOREIGN KEY (`usuarioId`) REFERENCES `Usuario`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

UPDATE `Organizacao`
SET `tipo` = 'DEMONSTRACAO', `status` = 'ATIVA', `plano` = 'DEMONSTRACAO',
    `limiteUsuarios` = 100, `limiteClientes` = 1000
WHERE `slug` = 'trigger-contabil';

UPDATE `Organizacao`
SET `testeAte` = DATE_ADD(NOW(), INTERVAL 14 DAY)
WHERE `tipo` = 'CLIENTE' AND `testeAte` IS NULL;

INSERT INTO `AssinaturaSaas` (`organizacaoId`, `plano`, `status`, `inicioTeste`, `fimTeste`, `valorMensal`, `atualizadoEm`)
SELECT `id`, `plano`, IF(`tipo` = 'DEMONSTRACAO', 'ATIVA', 'TESTE'), IF(`tipo` = 'CLIENTE', NOW(), NULL), `testeAte`,
       IF(`plano` = 'PROFISSIONAL', 249.90, IF(`plano` = 'ESSENCIAL', 129.90, 0)), NOW()
FROM `Organizacao`;

UPDATE `Usuario`
SET `adminPlataforma` = true
WHERE `id` = (
  SELECT `id` FROM (
    SELECT u.`id`
    FROM `Usuario` u
    INNER JOIN `Organizacao` o ON o.`id` = u.`organizacaoId`
    WHERE o.`slug` = 'trigger-contabil' AND u.`nivelAcesso` = 'ADMINISTRADOR'
    ORDER BY u.`id` ASC LIMIT 1
  ) administrador
);
