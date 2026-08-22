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
}
