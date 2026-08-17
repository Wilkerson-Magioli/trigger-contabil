-- AlterTable
-- Preserva os documentos atuais classificando-os como internos por padrão.
ALTER TABLE `Documento`
  ADD COLUMN `tipo` ENUM('ENVIADO_PELO_CLIENTE', 'ENVIADO_PARA_CLIENTE', 'INTERNO') NOT NULL DEFAULT 'INTERNO',
  ADD COLUMN `vencimento` DATETIME(3) NULL,
  ADD COLUMN `atualizadoEm` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3);
