import { TipoDocumento } from '@prisma/client';

export function normalizarTipoDocumento(
  tipo?: string | null
): TipoDocumento {
  const tipoRecebido = String(tipo || '').trim().toUpperCase();

  if (
    tipoRecebido === 'ENVIADO_PARA_CLIENTE' ||
    tipoRecebido === 'CLIENTE' ||
    tipoRecebido === 'ENVIADO'
  ) {
    return TipoDocumento.ENVIADO_PARA_CLIENTE;
  }

  if (
    tipoRecebido === 'ENVIADO_PELO_CLIENTE' ||
    tipoRecebido === 'CLIENTE_ENVIO'
  ) {
    return TipoDocumento.ENVIADO_PELO_CLIENTE;
  }

  return TipoDocumento.INTERNO;
}

export function normalizarVencimento(valor?: string | null) {
  if (!valor) return null;

  const data = new Date(`${valor}T12:00:00.000Z`);
  return Number.isNaN(data.getTime()) ? null : data;
}
