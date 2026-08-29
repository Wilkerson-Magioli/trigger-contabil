import request from 'supertest';
import { NivelAcesso, TipoAcesso } from '@prisma/client';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { criarPrismaMock, prismaMock } from './helpers/prismaMock';
import { tokenDeTeste } from './helpers/auth';

vi.mock('../src/prisma', async () => {
  const { prismaMock } = await import('./helpers/prismaMock');
  return { prisma: prismaMock, prismaSemEscopo: prismaMock };
});

import app from '../src/app';

describe('Organizações SaaS', () => {
  beforeEach(() => vi.clearAllMocks());

  it('cadastra publicamente um escritório em teste com administrador independente', async () => {
    const tx = criarPrismaMock();
    prismaMock.organizacao.findUnique.mockResolvedValue(null);
    prismaMock.usuario.findUnique.mockResolvedValue(null);
    tx.organizacao.create.mockResolvedValue({ id: 2, nome: 'Escritório B', slug: 'escritorio-b', testeAte: new Date() });
    tx.usuario.create.mockResolvedValue({ id: 20, nome: 'Admin B', email: 'admin@b.com', nivelAcesso: NivelAcesso.ADMINISTRADOR });
    tx.auditoriaSaas.create.mockResolvedValue({ id: 1 });
    prismaMock.$transaction.mockImplementation(async (callback: Function) => callback(tx));

    const resposta = await request(app)
      .post('/saas/cadastro')
      .send({
        escritorioNome: 'Escritório B',
        administradorNome: 'Admin B',
        administradorEmail: 'admin@b.com',
        administradorSenha: 'SenhaForte#123',
        plano: 'ESSENCIAL'
      });

    expect(resposta.status).toBe(201);
    expect(tx.usuario.create).toHaveBeenCalledWith(expect.objectContaining({
      data: expect.objectContaining({ organizacaoId: 2, nivelAcesso: NivelAcesso.ADMINISTRADOR })
    }));
    expect(prismaMock.$transaction).toHaveBeenCalledWith(
      expect.any(Function),
      { maxWait: 5000, timeout: 15000 }
    );
  });

  it('remove a antiga rota técnica de provisionamento Multi-Tenant', async () => {
    const tokenAdmin = tokenDeTeste(TipoAcesso.FUNCIONARIO, 1, 'admin@trigger.com', NivelAcesso.ADMINISTRADOR, 1);
    const resposta = await request(app)
      .post('/organizacoes')
      .set('Authorization', `Bearer ${tokenAdmin}`)
      .send({});
    expect(resposta.status).toBe(404);
    expect(prismaMock.$transaction).not.toHaveBeenCalled();
  });
});
