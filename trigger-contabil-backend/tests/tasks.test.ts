import request from 'supertest';
import { TipoAcesso, TipoNotificacao } from '@prisma/client';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { prismaMock } from './helpers/prismaMock';
import { tokenDeTeste } from './helpers/auth';

const { criarNotificacaoMock } = vi.hoisted(() => ({
  criarNotificacaoMock: vi.fn()
}));

vi.mock('../src/prisma', async () => {
  const { prismaMock } = await import('./helpers/prismaMock');
  return { prisma: prismaMock, prismaSemEscopo: prismaMock };
});
vi.mock('../src/services/notificacaoAutomaticaService', () => ({
  criarNotificacaoAutomatica: criarNotificacaoMock,
  notificarFuncionarios: vi.fn()
}));

import app from '../src/app';

describe('Tarefas', () => {
  const token = tokenDeTeste(TipoAcesso.FUNCIONARIO, 5);

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('cria tarefa com autor autenticado e notifica o responsável', async () => {
    prismaMock.cliente.findUnique.mockResolvedValue({ id: 7 });
    prismaMock.usuario.findFirst.mockResolvedValue({ id: 8 });
    prismaMock.tarefa.create.mockResolvedValue({
      id: 1,
      titulo: 'Conferir documento',
      status: 'A_FAZER',
      prioridade: 'ALTA',
      responsavel: {
        id: 8,
        nome: 'Responsável',
        email: 'responsavel@teste.com'
      },
      criadoPor: { id: 5 },
      cliente: { id: 7 }
    });

    const resposta = await request(app)
      .post('/tarefas')
      .set('Authorization', `Bearer ${token}`)
      .send({
        titulo: 'Conferir documento',
        prioridade: 'ALTA',
        clienteId: 7,
        responsavelId: 8
      });

    expect(resposta.status).toBe(201);
    expect(prismaMock.tarefa.create).toHaveBeenCalledWith({
      data: expect.objectContaining({
        criadoPorId: 5,
        clienteId: 7,
        responsavelId: 8,
        status: 'A_FAZER'
      }),
      include: expect.any(Object)
    });
    expect(criarNotificacaoMock).toHaveBeenCalledWith(
      expect.objectContaining({
        tipo: TipoNotificacao.TAREFA,
        usuarioId: 8,
        emailDestino: 'responsavel@teste.com'
      })
    );
  });

  it('organiza o Kanban por status', async () => {
    prismaMock.tarefa.findMany.mockResolvedValue([
      { id: 1, status: 'A_FAZER' },
      { id: 2, status: 'EM_ANDAMENTO' },
      { id: 3, status: 'CONCLUIDO' }
    ]);

    const resposta = await request(app)
      .get('/tarefas/kanban')
      .set('Authorization', `Bearer ${token}`);

    expect(resposta.status).toBe(200);
    expect(resposta.body.aFazer.map((item: { id: number }) => item.id)).toEqual([1]);
    expect(resposta.body.emAndamento.map((item: { id: number }) => item.id)).toEqual([2]);
    expect(resposta.body.concluido.map((item: { id: number }) => item.id)).toEqual([3]);
  });

  it('atualiza e exclui uma tarefa', async () => {
    prismaMock.usuario.findFirst.mockResolvedValue({ id: 8 });
    prismaMock.tarefa.findUnique.mockResolvedValue({
      id: 1,
      responsavelId: 8,
      responsavel: { id: 8 }
    });
    prismaMock.tarefa.update.mockResolvedValue({
      id: 1,
      prioridade: 'BAIXA',
      responsavelId: 8,
      responsavel: { id: 8 }
    });
    prismaMock.tarefa.delete.mockResolvedValue({ id: 1 });

    const atualizacao = await request(app)
      .put('/tarefas/1')
      .set('Authorization', `Bearer ${token}`)
      .send({ prioridade: 'BAIXA', responsavelId: 8 });
    const exclusao = await request(app)
      .delete('/tarefas/1')
      .set('Authorization', `Bearer ${token}`);

    expect(atualizacao.status).toBe(200);
    expect(exclusao.status).toBe(200);
    expect(prismaMock.tarefa.update).toHaveBeenCalledWith(
      expect.objectContaining({ where: { id: 1 } })
    );
    expect(prismaMock.tarefa.delete).toHaveBeenCalledWith({ where: { id: 1 } });
  });
});
