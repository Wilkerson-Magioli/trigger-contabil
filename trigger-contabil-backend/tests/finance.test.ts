import request from 'supertest';
import { TipoAcesso } from '@prisma/client';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { prismaMock } from './helpers/prismaMock';
import { tokenDeTeste } from './helpers/auth';

const { enviarNotificacaoMock } = vi.hoisted(() => ({
  enviarNotificacaoMock: vi.fn()
}));

vi.mock('../src/prisma', async () => {
  const { prismaMock } = await import('./helpers/prismaMock');
  return { prisma: prismaMock, prismaSemEscopo: prismaMock };
});
vi.mock('../src/services/notificacaoService', () => ({
  enviarNotificacao: enviarNotificacaoMock
}));

import app from '../src/app';

describe('Financeiro', () => {
  const token = tokenDeTeste(TipoAcesso.FUNCIONARIO, 5);

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('normaliza valor brasileiro ao criar lançamento', async () => {
    prismaMock.cliente.findUnique.mockResolvedValue({ id: 7 });
    prismaMock.financeiro.create.mockResolvedValue({
      id: 1,
      descricao: 'Honorários',
      valor: '1234.56',
      status: 'A_RECEBER',
      cliente: {
        id: 7,
        nome: 'Cliente Teste',
        email: 'cliente@teste.com'
      }
    });

    const resposta = await request(app)
      .post('/financeiro')
      .set('Authorization', `Bearer ${token}`)
      .send({
        descricao: 'Honorários',
        valor: '1.234,56',
        vencimento: '2026-08-31',
        clienteId: 7
      });

    expect(resposta.status).toBe(201);
    expect(prismaMock.financeiro.create).toHaveBeenCalledWith({
      data: expect.objectContaining({
        valor: 1234.56,
        clienteId: 7,
        status: 'A_RECEBER'
      }),
      include: { cliente: true }
    });
    expect(enviarNotificacaoMock).toHaveBeenCalledOnce();
  });

  it('lista lançamentos mais recentes primeiro', async () => {
    prismaMock.financeiro.findMany.mockResolvedValue([]);

    const resposta = await request(app)
      .get('/financeiro')
      .set('Authorization', `Bearer ${token}`);

    expect(resposta.status).toBe(200);
    expect(prismaMock.financeiro.findMany).toHaveBeenCalledWith({
      include: { cliente: true },
      orderBy: [{ criadoEm: 'desc' }, { id: 'desc' }]
    });
  });

  it('soma os valores por status no resumo', async () => {
    prismaMock.financeiro.aggregate
      .mockResolvedValueOnce({ _sum: { valor: '100.25' } })
      .mockResolvedValueOnce({ _sum: { valor: '250.50' } })
      .mockResolvedValueOnce({ _sum: { valor: '49.25' } });

    const resposta = await request(app)
      .get('/financeiro/resumo')
      .set('Authorization', `Bearer ${token}`);

    expect(resposta.status).toBe(200);
    expect(resposta.body).toMatchObject({
      recebido: 100.25,
      aReceber: 250.5,
      atrasado: 49.25,
      total: 400
    });
  });
});
