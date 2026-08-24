import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import request from 'supertest';
import { TipoAcesso } from '@prisma/client';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { criarPrismaMock, prismaMock } from './helpers/prismaMock';

vi.mock('../src/prisma', async () => {
  const { prismaMock } = await import('./helpers/prismaMock');
  return { prisma: prismaMock, prismaSemEscopo: prismaMock };
});

import app from '../src/app';

describe('Autenticação', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    prismaMock.organizacao.findUnique.mockResolvedValue({ id: 1, nome: 'Trigger Contábil', slug: 'trigger-contabil', ativo: true });
  });

  it('realiza login de funcionário e devolve JWT sem a senha', async () => {
    const senhaHash = await bcrypt.hash('123456', 4);
    prismaMock.usuario.findUnique.mockResolvedValue({
      id: 10,
      nome: 'Funcionário Teste',
      email: 'funcionario@teste.com',
      senha: senhaHash,
      tipoAcesso: TipoAcesso.FUNCIONARIO,
      ativo: true
      ,organizacaoId: 1,
      organizacao: { id: 1, nome: 'Trigger Contábil', slug: 'trigger-contabil', ativo: true }
    });

    const resposta = await request(app).post('/auth/login').send({
      email: 'funcionario@teste.com',
      senha: '123456',
      tipoAcesso: TipoAcesso.FUNCIONARIO
    });

    expect(resposta.status).toBe(200);
    expect(resposta.body.usuario).toEqual({
      id: 10,
      nome: 'Funcionário Teste',
      email: 'funcionario@teste.com',
      tipoAcesso: TipoAcesso.FUNCIONARIO,
      organizacao: { id: 1, nome: 'Trigger Contábil', slug: 'trigger-contabil', ativo: true }
    });
    expect(resposta.body.usuario).not.toHaveProperty('senha');
    expect(jwt.verify(resposta.body.token, process.env.JWT_SECRET as string)).toMatchObject({
      id: 10,
      tipoAcesso: TipoAcesso.FUNCIONARIO
    });
  });

  it('rejeita senha incorreta', async () => {
    prismaMock.usuario.findUnique.mockResolvedValue({
      id: 10,
      nome: 'Funcionário Teste',
      email: 'funcionario@teste.com',
      senha: await bcrypt.hash('senha-correta', 4),
      tipoAcesso: TipoAcesso.FUNCIONARIO,
      ativo: true
      ,organizacaoId: 1,
      organizacao: { id: 1, nome: 'Trigger Contábil', slug: 'trigger-contabil', ativo: true }
    });

    const resposta = await request(app).post('/auth/login').send({
      email: 'funcionario@teste.com',
      senha: 'senha-errada',
      tipoAcesso: TipoAcesso.FUNCIONARIO
    });

    expect(resposta.status).toBe(401);
    expect(resposta.body.erro).toBe('E-mail ou senha inválidos.');
  });

  it('rejeita tipo de acesso diferente do cadastro', async () => {
    prismaMock.usuario.findUnique.mockResolvedValue({
      id: 10,
      nome: 'Cliente Teste',
      email: 'cliente@teste.com',
      senha: await bcrypt.hash('123456', 4),
      tipoAcesso: TipoAcesso.CLIENTE,
      ativo: true
      ,organizacaoId: 1,
      organizacao: { id: 1, nome: 'Trigger Contábil', slug: 'trigger-contabil', ativo: true }
    });

    const resposta = await request(app).post('/auth/login').send({
      email: 'cliente@teste.com',
      senha: '123456',
      tipoAcesso: TipoAcesso.FUNCIONARIO
    });

    expect(resposta.status).toBe(401);
    expect(resposta.body.erro).toContain('Tipo de acesso inválido');
  });

  it('cadastra cliente e cria o vínculo em uma transação', async () => {
    const novoUsuario = {
      id: 20,
      nome: 'Cliente Novo',
      email: 'novo@teste.com',
      senha: 'hash-gerado',
      tipoAcesso: TipoAcesso.CLIENTE,
      ativo: true
    };
    const tx = criarPrismaMock();

    prismaMock.usuario.findUnique.mockResolvedValue(null);
    tx.usuario.create.mockResolvedValue(novoUsuario);
    tx.cliente.findFirst.mockResolvedValue(null);
    tx.cliente.create.mockResolvedValue({ id: 30 });
    prismaMock.$transaction.mockImplementation(async (callback: Function) => callback(tx));

    const resposta = await request(app).post('/auth/criar-conta').send({
      nome: 'Cliente Novo',
      email: 'novo@teste.com',
      senha: 'Senha#123',
      confirmarSenha: 'Senha#123',
      tipoAcesso: TipoAcesso.CLIENTE,
      cnpj: '12.345.678/0001-90'
    });

    expect(resposta.status).toBe(201);
    expect(resposta.body.usuario).not.toHaveProperty('senha');
    expect(tx.cliente.create).toHaveBeenCalledWith({
      data: expect.objectContaining({
        usuarioId: 20,
        cnpj: '12345678000190',
        email: 'novo@teste.com'
      })
    });
  });

  it('impede cadastro com e-mail duplicado', async () => {
    prismaMock.usuario.findUnique.mockResolvedValue({ id: 1 });

    const resposta = await request(app).post('/auth/criar-conta').send({
      nome: 'Cliente Novo',
      email: 'existente@teste.com',
      senha: 'Senha#123',
      confirmarSenha: 'Senha#123',
      tipoAcesso: TipoAcesso.CLIENTE
    });

    expect(resposta.status).toBe(400);
    expect(resposta.body.erro).toBe('E-mail já cadastrado.');
    expect(prismaMock.$transaction).not.toHaveBeenCalled();
  });

  it('impede cadastro público de funcionário', async () => {
    const resposta = await request(app).post('/auth/criar-conta').send({
      nome: 'Funcionário Indevido',
      email: 'indevido@teste.com',
      senha: 'Senha#123',
      confirmarSenha: 'Senha#123',
      tipoAcesso: TipoAcesso.FUNCIONARIO
    });

    expect(resposta.status).toBe(403);
    expect(prismaMock.usuario.findUnique).not.toHaveBeenCalled();
  });

  it('rejeita senha fraca em novo cadastro', async () => {
    const resposta = await request(app).post('/auth/criar-conta').send({
      nome: 'Cliente Novo',
      email: 'fraco@teste.com',
      senha: '12345678',
      confirmarSenha: '12345678',
      tipoAcesso: TipoAcesso.CLIENTE,
      cnpj: '12.345.678/0001-90'
    });

    expect(resposta.status).toBe(400);
    expect(prismaMock.$transaction).not.toHaveBeenCalled();
  });

  it('obriga usuário existente a trocar a senha antes de acessar o sistema', async () => {
    prismaMock.usuario.findUnique.mockResolvedValue({
      id: 10,
      nome: 'Usuário Existente',
      email: 'existente@teste.com',
      senha: await bcrypt.hash('123456', 4),
      tipoAcesso: TipoAcesso.FUNCIONARIO,
      ativo: true,
      senhaPrecisaAlterar: true
      ,organizacaoId: 1,
      organizacao: { id: 1, nome: 'Trigger Contábil', slug: 'trigger-contabil', ativo: true }
    });

    const login = await request(app).post('/auth/login').send({
      email: 'existente@teste.com',
      senha: '123456',
      tipoAcesso: TipoAcesso.FUNCIONARIO
    });

    expect(login.status).toBe(200);
    expect(login.body.usuario.senhaPrecisaAlterar).toBe(true);

    const acesso = await request(app)
      .get('/tarefas')
      .set('Authorization', `Bearer ${login.body.token}`);
    expect(acesso.status).toBe(403);
    expect(acesso.body.codigo).toBe('TROCA_SENHA_OBRIGATORIA');

    prismaMock.usuario.update.mockResolvedValue({ id: 10 });
    const troca = await request(app)
      .post('/auth/alterar-senha')
      .set('Authorization', `Bearer ${login.body.token}`)
      .send({ novaSenha: 'NovaSenha#123', confirmarSenha: 'NovaSenha#123' });

    expect(troca.status).toBe(200);
    expect(prismaMock.usuario.update).toHaveBeenCalledWith({
      where: { id: 10 },
      data: expect.objectContaining({ senhaPrecisaAlterar: false })
    });
  });

  it('protege downloads contra acesso sem autenticação', async () => {
    const resposta = await request(app).get('/uploads/arquivo.pdf');

    expect(resposta.status).toBe(401);
  });

  it('bloqueia o login após três tentativas inválidas', async () => {
    prismaMock.usuario.findUnique.mockResolvedValue({
      id: 50,
      nome: 'Usuário Protegido',
      email: 'bloqueio@teste.com',
      senha: await bcrypt.hash('SenhaCorreta#123', 4),
      tipoAcesso: TipoAcesso.FUNCIONARIO,
      ativo: true,
      senhaPrecisaAlterar: false
      ,organizacaoId: 1,
      organizacao: { id: 1, nome: 'Trigger Contábil', slug: 'trigger-contabil', ativo: true }
    });

    for (let tentativa = 0; tentativa < 3; tentativa += 1) {
      const resposta = await request(app).post('/auth/login').send({
        email: 'bloqueio@teste.com',
        senha: 'SenhaErrada#123',
        tipoAcesso: TipoAcesso.FUNCIONARIO
      });
      expect(resposta.status).toBe(401);
    }

    const bloqueada = await request(app).post('/auth/login').send({
      email: 'bloqueio@teste.com',
      senha: 'SenhaCorreta#123',
      tipoAcesso: TipoAcesso.FUNCIONARIO
    });

    expect(bloqueada.status).toBe(429);
    expect(bloqueada.headers['retry-after']).toBeDefined();
  });
});
