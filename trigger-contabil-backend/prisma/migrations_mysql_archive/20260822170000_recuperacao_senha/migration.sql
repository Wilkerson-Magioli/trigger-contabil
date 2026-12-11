CREATE TABLE `TokenRecuperacaoSenha` (
  `id` INTEGER NOT NULL AUTO_INCREMENT,
  `tokenHash` VARCHAR(191) NOT NULL,
  `expiraEm` DATETIME(3) NOT NULL,
  `usadoEm` DATETIME(3) NULL,
  `criadoEm` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `usuarioId` INTEGER NOT NULL,

  UNIQUE INDEX `TokenRecuperacaoSenha_tokenHash_key`(`tokenHash`),
  INDEX `TokenRecuperacaoSenha_usuarioId_usadoEm_idx`(`usuarioId`, `usadoEm`),
  INDEX `TokenRecuperacaoSenha_expiraEm_idx`(`expiraEm`),
  PRIMARY KEY (`id`),
  CONSTRAINT `TokenRecuperacaoSenha_usuarioId_fkey`
    FOREIGN KEY (`usuarioId`) REFERENCES `Usuario`(`id`)
    ON DELETE CASCADE ON UPDATE CASCADE
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
