export function limparCampo(valor?: string) {
  const texto = valor?.trim();
  return texto && texto.length > 0 ? texto : undefined;
}

export function limparDocumento(valor?: string) {
  const texto = valor?.replace(/\D/g, '');
  return texto && texto.length > 0 ? texto : undefined;
}

export function criarDataSegura(data?: string) {
  const texto = data?.trim();

  if (!texto) return undefined;

  const valor = new Date(`${texto}T12:00:00`);
  return Number.isNaN(valor.getTime()) ? undefined : valor;
}
