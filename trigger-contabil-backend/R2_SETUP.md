# Cloudflare R2

O backend usa o R2 quando as quatro variáveis abaixo estão preenchidas. Sem elas,
continua salvando em `uploads/`, permitindo desenvolvimento local sem dependências
externas.

1. Crie um bucket privado no Cloudflare R2.
2. Crie um token de API com permissão de leitura e escrita nesse bucket.
3. Copie `.env.example` para `.env` e preencha:

```env
R2_ACCOUNT_ID=
R2_ACCESS_KEY_ID=
R2_SECRET_ACCESS_KEY=
R2_BUCKET=
```

O valor persistido no banco continua sendo apenas o nome/chave do arquivo. A rota
`GET /uploads/:arquivo` primeiro procura arquivos legados na pasta local e, quando
não os encontra, gera uma URL assinada do bucket com validade de cinco minutos.

Não é necessário habilitar acesso público ou configurar um domínio no bucket.
Os arquivos locais existentes não são migrados nem removidos automaticamente.
