import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import request from 'supertest';
import { TipoAcesso } from '@prisma/client';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { criarPrismaMock, prismaMock } from './helpers/prismaMock';

vi.mock('../src/prisma', async () => {
  const { prismaMock } = await import('./helpers/prismaMock');
  return { prisma: prismaMock };
});

import app from '../src/app';

describe('Autenticação', () => {
  beforeEach(() => {
    vi.clearAllMocks();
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
      tipoAcesso: TipoAcesso.FUNCIONARIO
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
      senha: '123456',
      confirmarSenha: '123456',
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
      senha: '123456',
      confirmarSenha: '123456',
      tipoAcesso: TipoAcesso.CLIENTE
    });

    expect(resposta.status).toBe(400);
    expect(resposta.body.erro).toBe('E-mail já cadastrado.');
    expect(prismaMock.$transaction).not.toHaveBeenCalled();
  });
});
