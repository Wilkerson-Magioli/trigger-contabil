-- Novas contas já nascem com senha forte e não precisam de troca.
ALTER TABLE `Usuario`
  ADD COLUMN `senhaPrecisaAlterar` BOOLEAN NOT NULL DEFAULT false;

-- As senhas existentes não podem ser recuperadas a partir do hash.
-- Por segurança, todos os usuários atuais devem definir uma nova senha no próximo login.
UPDATE `Usuario`
SET `senhaPrecisaAlterar` = true;
