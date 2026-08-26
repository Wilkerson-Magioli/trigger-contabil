import { PlanoSaas } from '@prisma/client';

export const PLANOS_SAAS = {
  [PlanoSaas.DEMONSTRACAO]: { valor: 0, limiteUsuarios: 100, limiteClientes: 1000 },
  [PlanoSaas.ESSENCIAL]: { valor: 129.9, limiteUsuarios: 3, limiteClientes: 50 },
  [PlanoSaas.PROFISSIONAL]: { valor: 249.9, limiteUsuarios: 10, limiteClientes: 300 }
} as const;

export const DIAS_TESTE_GRATUITO = 14;
