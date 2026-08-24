import request from 'supertest';
import { NivelAcesso, TipoAcesso } from '@prisma/client';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { prismaMock } from './helpers/prismaMock';
import { tokenDeTeste } from './helpers/auth';

vi.mock('../src/prisma', async () => {
  const { prismaMock } = await import('./helpers/prismaMock');
  return { prisma: prismaMock, prismaSemEscopo: prismaMock };
});

import app from '../src/app';

describe('Relatórios', () => {
  const contador = tokenDeTeste(TipoAcesso.FUNCIONARIO, 2, 'contador@teste.com', NivelAcesso.CONTADOR, 2);

  beforeEach(() => {
    vi.clearAllMocks();
    prismaMock.financeiro.findMany.mockResolvedValue([]);
    prismaMock.documento.findMany.mockResolvedValue([]);
    prismaMock.tarefa.findMany.mockResolvedValue([]);
    prismaMock.cliente.findMany.mockResolvedValue([]);
  });

  it('calcula indicadores e encaminha filtros de período e cliente', async () => {
    prismaMock.financeiro.findMany.mockResolvedValue([
      { id: 1, valor: 100, status: 'RECEBIDO', cliente: { nome: 'Cliente A' } },
      { id: 2, valor: 50, status: 'ATRASADO', cliente: { nome: 'Cliente A' } }
    ]);
    prismaMock.documento.findMany.mockResolvedValue([{ id: 1, status: 'PENDENTE', cliente: { nome: 'Cliente A' } }]);
    prismaMock.tarefa.findMany.mockResolvedValue([{ id: 1, status: 'CONCLUIDO' }]);
    prismaMock.cliente.findMany.mockResolvedValue([{ id: 7, status: 'ATIVO' }]);

    const resposta = await request(app)
      .get('/relatorios?inicio=2026-08-01&fim=2026-08-31&clienteId=7')
      .set('Authorization', `Bearer ${contador}`);

    expect(resposta.status).toBe(200);
    expect(resposta.body.indicadores.financeiro).toEqual({ total: 150, recebido: 100, aReceber: 0, atrasado: 50 });
    expect(resposta.body.indicadores.documentos.total).toBe(1);
    expect(prismaMock.financeiro.findMany).toHaveBeenCalledWith(expect.objectContaining({
      where: expect.objectContaining({ clienteId: 7, criadoEm: expect.any(Object) })
    }));
  });

  it('exporta Excel autenticado', async () => {
    prismaMock.cliente.findMany.mockResolvedValue([{
      id: 7, nome: 'Cliente A', email: 'cliente@teste.com', cnpj: '123', cpf: null,
      status: 'ATIVO', criadoEm: new Date('2026-08-20T12:00:00Z')
    }]);

    const resposta = await request(app)
      .get('/relatorios/exportar?tipo=clientes')
      .set('Authorization', `Bearer ${contador}`);

    expect(resposta.status).toBe(200);
    expect(resposta.headers['content-type']).toContain('application/vnd.openxmlformats');
    expect(resposta.headers['content-disposition']).toContain('relatorio-clientes.xlsx');
    expect(resposta.status).toBe(200);
  }, 15_000);

  it('bloqueia relatórios para assistente', async () => {
    const assistente = tokenDeTeste(TipoAcesso.FUNCIONARIO, 3, 'assistente@teste.com', NivelAcesso.ASSISTENTE, 2);
    const resposta = await request(app).get('/relatorios').set('Authorization', `Bearer ${assistente}`);
    expect(resposta.status).toBe(403);
    expect(prismaMock.financeiro.findMany).not.toHaveBeenCalled();
  });
});
