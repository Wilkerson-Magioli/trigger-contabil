import { vi } from 'vitest';

export function criarPrismaMock() {
  return {
    organizacao: {
      findUnique: vi.fn(),
      create: vi.fn()
    },
    usuario: {
      findUnique: vi.fn(),
      findFirst: vi.fn(),
      findMany: vi.fn(),
      create: vi.fn(),
      update: vi.fn()
    },
    cliente: {
      findUnique: vi.fn(),
      findFirst: vi.fn(),
      findMany: vi.fn(),
      create: vi.fn(),
      update: vi.fn()
    },
    documento: {
      findUnique: vi.fn(),
      findFirst: vi.fn(),
      findMany: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn()
    },
    tarefa: {
      findUnique: vi.fn(),
      findMany: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn()
    },
    financeiro: {
      findMany: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
      aggregate: vi.fn()
    },
    notificacao: {
      findMany: vi.fn(),
      create: vi.fn(),
      update: vi.fn()
    },
    comunicado: {
      findMany: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      findUnique: vi.fn(),
      delete: vi.fn()
    },
    importacao: {
      findFirst: vi.fn(),
      findMany: vi.fn(),
      create: vi.fn(),
      delete: vi.fn()
    },
    tokenRecuperacaoSenha: {
      findUnique: vi.fn(),
      create: vi.fn(),
      updateMany: vi.fn()
    },
    $transaction: vi.fn()
  };
}

export const prismaMock = criarPrismaMock();
