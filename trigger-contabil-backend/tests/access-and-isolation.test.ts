import request from 'supertest';
import { TipoAcesso } from '@prisma/client';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { prismaMock } from './helpers/prismaMock';
import { tokenDeTeste } from './helpers/auth';

vi.mock('../src/prisma', async () => {
  const { prismaMock } = await import('./helpers/prismaMock');
  return { prisma: prismaMock, prismaSemEscopo: prismaMock };
});

import app from '../src/app';

describe('Autorização e isolamento do portal do cliente', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('rejeita rota protegida sem token', async () => {
    const resposta = await request(app).get('/tarefas');

    expect(resposta.status).toBe(401);
    expect(resposta.body.erro).toBe('Token não informado');
  });

  it('impede cliente de acessar tarefas, financeiro e documentos internos', async () => {
    const token = tokenDeTeste(TipoAcesso.CLIENTE, 40);

    const [tarefas, financeiro, documentos] = await Promise.all([
      request(app).get('/tarefas').set('Authorization', `Bearer ${token}`),
      request(app).get('/financeiro').set('Authorization', `Bearer ${token}`),
      request(app).get('/documentos').set('Authorization', `Bearer ${token}`)
    ]);

    expect(tarefas.status).toBe(403);
    expect(financeiro.status).toBe(403);
    expect(documentos.status).toBe(403);
    expect(prismaMock.tarefa.findMany).not.toHaveBeenCalled();
    expect(prismaMock.financeiro.findMany).not.toHaveBeenCalled();
    expect(prismaMock.documento.findMany).not.toHaveBeenCalled();
  });

  it('impede funcionário de usar rotas exclusivas do portal', async () => {
    const token = tokenDeTeste(TipoAcesso.FUNCIONARIO, 1);

    const resposta = await request(app)
      .get('/portal-cliente/documentos')
      .set('Authorization', `Bearer ${token}`);

    expect(resposta.status).toBe(403);
    expect(prismaMock.cliente.findUnique).not.toHaveBeenCalled();
  });

  it('lista somente documentos vinculados ao cliente autenticado', async () => {
    const token = tokenDeTeste(TipoAcesso.CLIENTE, 40);
    const cliente = { id: 7, usuarioId: 40, nome: 'Cliente Sete' };
    prismaMock.cliente.findUnique.mockResolvedValue(cliente);
    prismaMock.documento.findMany.mockResolvedValue([
      { id: 70, clienteId: 7, nome: 'Documento do cliente' }
    ]);

    const resposta = await request(app)
      .get('/portal-cliente/documentos')
      .set('Authorization', `Bearer ${token}`);

    expect(resposta.status).toBe(200);
    expect(resposta.body.documentos).toHaveLength(1);
    expect(prismaMock.cliente.findUnique).toHaveBeenCalledWith({
      where: { usuarioId: 40 }
    });
    expect(prismaMock.documento.findMany).toHaveBeenCalledWith({
      where: { clienteId: 7 },
      orderBy: { criadoEm: 'desc' }
    });
  });

  it('não permite excluir documento pertencente a outro cliente', async () => {
    const token = tokenDeTeste(TipoAcesso.CLIENTE, 40);
    prismaMock.cliente.findUnique.mockResolvedValue({
      id: 7,
      usuarioId: 40,
      nome: 'Cliente Sete'
    });
    prismaMock.documento.findFirst.mockResolvedValue(null);

    const resposta = await request(app)
      .delete('/portal-cliente/documentos/999')
      .set('Authorization', `Bearer ${token}`);

    expect(resposta.status).toBe(404);
    expect(prismaMock.documento.findFirst).toHaveBeenCalledWith({
      where: { id: 999, clienteId: 7 }
    });
    expect(prismaMock.documento.delete).not.toHaveBeenCalled();
  });

  it('impede cliente de baixar arquivo vinculado a outra conta', async () => {
    const token = tokenDeTeste(TipoAcesso.CLIENTE, 40);
    prismaMock.cliente.findUnique.mockResolvedValue({
      id: 7,
      usuarioId: 40,
      nome: 'Cliente Sete'
    });
    prismaMock.documento.findFirst.mockResolvedValue(null);
    prismaMock.importacao.findFirst.mockResolvedValue(null);

    const resposta = await request(app)
      .get('/uploads/arquivo-de-outro-cliente.pdf')
      .set('Authorization', `Bearer ${token}`);

    expect(resposta.status).toBe(403);
    expect(resposta.body.erro).toContain('Acesso negado');
  });
});
