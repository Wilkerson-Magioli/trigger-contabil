import { describe, expect, it } from 'vitest';
import { aplicarEscopoTenant } from '../src/prisma';

describe('Escopo Multi-Tenant', () => {
  it('adiciona a organização em leituras, alterações e exclusões', () => {
    for (const operacao of ['findMany', 'findUnique', 'update', 'delete', 'count', 'aggregate', 'groupBy']) {
      const args = aplicarEscopoTenant('Documento', operacao, { where: { id: 9 } }, 2);
      expect(args.where).toEqual({ id: 9, organizacaoId: 2 });
    }
  });

  it('impede que o cliente sobrescreva a organização ao criar dados', () => {
    const args = aplicarEscopoTenant('Cliente', 'create', {
      data: { nome: 'Cliente B', organizacaoId: 999 }
    }, 2);
    expect(args.data.organizacaoId).toBe(2);
  });

  it('não aplica organização em modelos globais', () => {
    const args = { where: { slug: 'escritorio-b' } };
    expect(aplicarEscopoTenant('Organizacao', 'findUnique', args, 2)).toBe(args);
  });

  it('não inventa escopo fora de uma requisição autenticada', () => {
    const args = { where: { id: 9 } };
    expect(aplicarEscopoTenant('Documento', 'findUnique', args)).toBe(args);
  });
});
