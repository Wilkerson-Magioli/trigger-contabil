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

describe('Níveis de acesso dos funcionários', () => {
  beforeEach(() => vi.clearAllMocks());

  it('permite ao contador acessar o financeiro, mas não gerenciar usuários', async () => {
    const token = tokenDeTeste(
      TipoAcesso.FUNCIONARIO,
      2,
      'contador@teste.com',
      NivelAcesso.CONTADOR
    );
    prismaMock.financeiro.findMany.mockResolvedValue([]);

    const financeiro = await request(app)
      .get('/financeiro')
      .set('Authorization', `Bearer ${token}`);
    const usuarios = await request(app)
      .patch('/usuarios/funcionarios/3/nivel-acesso')
      .set('Authorization', `Bearer ${token}`)
      .send({ nivelAcesso: NivelAcesso.ASSISTENTE });

    expect(financeiro.status).toBe(200);
    expect(usuarios.status).toBe(403);
    expect(prismaMock.usuario.update).not.toHaveBeenCalled();
  });

  it('bloqueia financeiro e comunicados para assistente', async () => {
    const token = tokenDeTeste(
      TipoAcesso.FUNCIONARIO,
      3,
      'assistente@teste.com',
      NivelAcesso.ASSISTENTE
    );

    const [financeiro, comunicados] = await Promise.all([
      request(app).get('/financeiro').set('Authorization', `Bearer ${token}`),
      request(app).get('/comunicados').set('Authorization', `Bearer ${token}`)
    ]);

    expect(financeiro.status).toBe(403);
    expect(comunicados.status).toBe(403);
    expect(prismaMock.financeiro.findMany).not.toHaveBeenCalled();
    expect(prismaMock.comunicado.findMany).not.toHaveBeenCalled();
  });

  it('permite ao administrador alterar o nível de outro funcionário', async () => {
    const token = tokenDeTeste(
      TipoAcesso.FUNCIONARIO,
      1,
      'admin@teste.com',
      NivelAcesso.ADMINISTRADOR
    );
    prismaMock.usuario.findFirst.mockResolvedValue({
      id: 2,
      tipoAcesso: TipoAcesso.FUNCIONARIO
    });
    prismaMock.usuario.update.mockResolvedValue({
      id: 2,
      nome: 'Funcionário',
      email: 'funcionario@teste.com',
      nivelAcesso: NivelAcesso.CONTADOR
    });

    const resposta = await request(app)
      .patch('/usuarios/funcionarios/2/nivel-acesso')
      .set('Authorization', `Bearer ${token}`)
      .send({ nivelAcesso: NivelAcesso.CONTADOR });

    expect(resposta.status).toBe(200);
    expect(prismaMock.usuario.update).toHaveBeenCalledWith(
      expect.objectContaining({ data: { nivelAcesso: NivelAcesso.CONTADOR } })
    );
  });

  it('impede o administrador de alterar o próprio nível', async () => {
    const token = tokenDeTeste(
      TipoAcesso.FUNCIONARIO,
      1,
      'admin@teste.com',
      NivelAcesso.ADMINISTRADOR
    );

    const resposta = await request(app)
      .patch('/usuarios/funcionarios/1/nivel-acesso')
      .set('Authorization', `Bearer ${token}`)
      .send({ nivelAcesso: NivelAcesso.ASSISTENTE });

    expect(resposta.status).toBe(400);
    expect(prismaMock.usuario.update).not.toHaveBeenCalled();
  });
});
