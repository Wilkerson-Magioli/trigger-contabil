-- Adiciona os níveis internos sem atribuir permissões a contas de clientes.
ALTER TABLE `Usuario`
  ADD COLUMN `nivelAcesso` ENUM('ADMINISTRADOR', 'CONTADOR', 'ASSISTENTE') NULL;

-- Preserva integralmente o acesso dos funcionários existentes.
UPDATE `Usuario`
SET `nivelAcesso` = 'ADMINISTRADOR'
WHERE `tipoAcesso` = 'FUNCIONARIO';
