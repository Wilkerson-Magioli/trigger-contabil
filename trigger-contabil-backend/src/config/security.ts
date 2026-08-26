export const SENHA_MINIMA = 8;

export const MENSAGEM_SENHA_FORTE =
  'A senha deve ter no mínimo 8 caracteres, com letra maiúscula, letra minúscula, número e caractere especial.';

export function senhaEhForte(senha: string) {
  return (
    senha.length >= SENHA_MINIMA &&
    /[A-Z]/.test(senha) &&
    /[a-z]/.test(senha) &&
    /\d/.test(senha) &&
    /[^A-Za-z0-9]/.test(senha)
  );
}

export function validarConfiguracaoSegura() {
  const jwtSecret = process.env.JWT_SECRET?.trim();

  if (!jwtSecret || jwtSecret.length < 32) {
    throw new Error('JWT_SECRET deve possuir pelo menos 32 caracteres.');
  }

  if (!process.env.DATABASE_URL?.trim()) {
    throw new Error('DATABASE_URL não foi definida.');
  }

  if (process.env.NODE_ENV === 'production') {
    if (!process.env.FRONTEND_URL?.startsWith('https://')) {
      throw new Error('FRONTEND_URL de produção deve usar HTTPS.');
    }

    if (process.env.STORAGE_PROVIDER !== 'r2') {
      throw new Error('STORAGE_PROVIDER deve ser r2 em produção.');
    }

    for (const nome of ['R2_ACCOUNT_ID', 'R2_ACCESS_KEY_ID', 'R2_SECRET_ACCESS_KEY', 'R2_BUCKET']) {
      if (!process.env[nome]?.trim()) throw new Error(`${nome} não foi definida.`);
    }

    if (process.env.EMAIL_ENABLED !== 'false' || process.env.MAIL_DISABLED !== 'true') {
      throw new Error('E-mail deve permanecer desativado nesta versão de produção.');
    }
  }
}
