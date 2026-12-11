-- A organização inicial recebe integralmente a baseline existente.
CREATE TABLE `Organizacao` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `nome` VARCHAR(191) NOT NULL,
    `slug` VARCHAR(191) NOT NULL,
    `ativo` BOOLEAN NOT NULL DEFAULT true,
    `criadoEm` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `atualizadoEm` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    UNIQUE INDEX `Organizacao_slug_key`(`slug`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

INSERT INTO `Organizacao` (`nome`, `slug`, `ativo`, `atualizadoEm`)
VALUES ('Trigger Contábil', 'trigger-contabil', true, CURRENT_TIMESTAMP(3));

SET @organizacao_inicial = (SELECT `id` FROM `Organizacao` WHERE `slug` = 'trigger-contabil' LIMIT 1);

ALTER TABLE `Usuario` ADD COLUMN `organizacaoId` INTEGER NULL;
ALTER TABLE `Cliente` ADD COLUMN `organizacaoId` INTEGER NULL;
ALTER TABLE `Tarefa` ADD COLUMN `organizacaoId` INTEGER NULL;
ALTER TABLE `Documento` ADD COLUMN `organizacaoId` INTEGER NULL;
ALTER TABLE `Financeiro` ADD COLUMN `organizacaoId` INTEGER NULL;
ALTER TABLE `Notificacao` ADD COLUMN `organizacaoId` INTEGER NULL;
ALTER TABLE `Comunicado` ADD COLUMN `organizacaoId` INTEGER NULL;
ALTER TABLE `Importacao` ADD COLUMN `organizacaoId` INTEGER NULL;

UPDATE `Usuario` SET `organizacaoId` = @organizacao_inicial WHERE `organizacaoId` IS NULL;
UPDATE `Cliente` SET `organizacaoId` = @organizacao_inicial WHERE `organizacaoId` IS NULL;
UPDATE `Tarefa` SET `organizacaoId` = @organizacao_inicial WHERE `organizacaoId` IS NULL;
UPDATE `Documento` SET `organizacaoId` = @organizacao_inicial WHERE `organizacaoId` IS NULL;
UPDATE `Financeiro` SET `organizacaoId` = @organizacao_inicial WHERE `organizacaoId` IS NULL;
UPDATE `Notificacao` SET `organizacaoId` = @organizacao_inicial WHERE `organizacaoId` IS NULL;
UPDATE `Comunicado` SET `organizacaoId` = @organizacao_inicial WHERE `organizacaoId` IS NULL;
UPDATE `Importacao` SET `organizacaoId` = @organizacao_inicial WHERE `organizacaoId` IS NULL;

ALTER TABLE `Usuario` MODIFY `organizacaoId` INTEGER NOT NULL;
ALTER TABLE `Cliente` MODIFY `organizacaoId` INTEGER NOT NULL;
ALTER TABLE `Tarefa` MODIFY `organizacaoId` INTEGER NOT NULL;
ALTER TABLE `Documento` MODIFY `organizacaoId` INTEGER NOT NULL;
ALTER TABLE `Financeiro` MODIFY `organizacaoId` INTEGER NOT NULL;
ALTER TABLE `Notificacao` MODIFY `organizacaoId` INTEGER NOT NULL;
ALTER TABLE `Comunicado` MODIFY `organizacaoId` INTEGER NOT NULL;
ALTER TABLE `Importacao` MODIFY `organizacaoId` INTEGER NOT NULL;

CREATE INDEX `Usuario_organizacaoId_idx` ON `Usuario`(`organizacaoId`);
CREATE INDEX `Cliente_organizacaoId_idx` ON `Cliente`(`organizacaoId`);
CREATE INDEX `Tarefa_organizacaoId_idx` ON `Tarefa`(`organizacaoId`);
CREATE INDEX `Documento_organizacaoId_idx` ON `Documento`(`organizacaoId`);
CREATE INDEX `Financeiro_organizacaoId_idx` ON `Financeiro`(`organizacaoId`);
CREATE INDEX `Notificacao_organizacaoId_idx` ON `Notificacao`(`organizacaoId`);
CREATE INDEX `Comunicado_organizacaoId_idx` ON `Comunicado`(`organizacaoId`);
CREATE INDEX `Importacao_organizacaoId_idx` ON `Importacao`(`organizacaoId`);

ALTER TABLE `Usuario` ADD CONSTRAINT `Usuario_organizacaoId_fkey` FOREIGN KEY (`organizacaoId`) REFERENCES `Organizacao`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE `Cliente` ADD CONSTRAINT `Cliente_organizacaoId_fkey` FOREIGN KEY (`organizacaoId`) REFERENCES `Organizacao`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE `Tarefa` ADD CONSTRAINT `Tarefa_organizacaoId_fkey` FOREIGN KEY (`organizacaoId`) REFERENCES `Organizacao`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE `Documento` ADD CONSTRAINT `Documento_organizacaoId_fkey` FOREIGN KEY (`organizacaoId`) REFERENCES `Organizacao`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE `Financeiro` ADD CONSTRAINT `Financeiro_organizacaoId_fkey` FOREIGN KEY (`organizacaoId`) REFERENCES `Organizacao`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE `Notificacao` ADD CONSTRAINT `Notificacao_organizacaoId_fkey` FOREIGN KEY (`organizacaoId`) REFERENCES `Organizacao`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE `Comunicado` ADD CONSTRAINT `Comunicado_organizacaoId_fkey` FOREIGN KEY (`organizacaoId`) REFERENCES `Organizacao`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE `Importacao` ADD CONSTRAINT `Importacao_organizacaoId_fkey` FOREIGN KEY (`organizacaoId`) REFERENCES `Organizacao`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
