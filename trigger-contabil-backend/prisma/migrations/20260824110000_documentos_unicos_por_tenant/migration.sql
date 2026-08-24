DROP INDEX `Cliente_cnpj_key` ON `Cliente`;
DROP INDEX `Cliente_cpf_key` ON `Cliente`;

CREATE UNIQUE INDEX `Cliente_organizacaoId_cnpj_key` ON `Cliente`(`organizacaoId`, `cnpj`);
CREATE UNIQUE INDEX `Cliente_organizacaoId_cpf_key` ON `Cliente`(`organizacaoId`, `cpf`);
