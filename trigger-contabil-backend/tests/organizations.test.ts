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

describe('Organizações', () => {
  const tokenAdmin = tokenDeTeste(
    TipoAcesso.FUNCIONARIO,
    1,
    'admin@trigger.com',
    NivelAcesso.ADMINISTRADOR,
    1
  );

  beforeEach(() => vi.clearAllMocks());

  it('provisiona uma organização com administrador independente', async () => {
    const tx = criarPrismaMock();
    prismaMock.organizacao.findUnique.mockResolvedValue(null);
    prismaMock.usuario.findUnique.mockResolvedValue(null);
    tx.organizacao.create.mockResolvedValue({ id: 2, nome: 'Escritório B', slug: 'escritorio-b' });
    tx.usuario.create.mockResolvedValue({ id: 20, nome: 'Admin B', email: 'admin@b.com', nivelAcesso: NivelAcesso.ADMINISTRADOR });
    prismaMock.$transaction.mockImplementation(async (callback: Function) => callback(tx));

    const resposta = await request(app)
      .post('/organizacoes')
      .set('Authorization', `Bearer ${tokenAdmin}`)
      .send({
        nome: 'Escritório B',
        slug: 'escritorio-b',
        administradorNome: 'Admin B',
        administradorEmail: 'admin@b.com',
        administradorSenha: 'SenhaForte#123'
      });

    expect(resposta.status).toBe(201);
    expect(tx.usuario.create).toHaveBeenCalledWith(expect.objectContaining({
      data: expect.objectContaining({ organizacaoId: 2, nivelAcesso: NivelAcesso.ADMINISTRADOR })
    }));
  });

  it('impede assistente de provisionar outra organização', async () => {
    const tokenAssistente = tokenDeTeste(
      TipoAcesso.FUNCIONARIO,
      3,
      'assistente@trigger.com',
      NivelAcesso.ASSISTENTE,
      1
    );
    const resposta = await request(app)
      .post('/organizacoes')
      .set('Authorization', `Bearer ${tokenAssistente}`)
      .send({});
    expect(resposta.status).toBe(403);
    expect(prismaMock.$transaction).not.toHaveBeenCalled();
  });
});
