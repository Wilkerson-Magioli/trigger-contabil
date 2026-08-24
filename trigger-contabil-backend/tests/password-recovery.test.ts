import bcrypt from 'bcryptjs';
import request from 'supertest';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { prismaMock } from './helpers/prismaMock';
import { sendEmail } from '../src/services/emailService';

vi.mock('../src/prisma', async () => {
  const { prismaMock } = await import('./helpers/prismaMock');
  return { prisma: prismaMock, prismaSemEscopo: prismaMock };
});

vi.mock('../src/services/emailService', () => ({
  sendEmail: vi.fn().mockResolvedValue({ success: true, skipped: false })
}));

import app from '../src/app';

describe('Recuperação de senha', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    prismaMock.$transaction.mockImplementation(async (callback: Function) => callback(prismaMock));
  });

  it('responde de forma neutra para e-mail inexistente', async () => {
    prismaMock.usuario.findUnique.mockResolvedValue(null);

    const resposta = await request(app)
      .post('/auth/esqueci-senha')
      .send({ email: 'inexistente@teste.com' });

    expect(resposta.status).toBe(200);
    expect(resposta.body.mensagem).toContain('Se o e-mail estiver cadastrado');
    expect(prismaMock.tokenRecuperacaoSenha.create).not.toHaveBeenCalled();
    expect(sendEmail).not.toHaveBeenCalled();
  });

  it('salva somente o hash e envia o link para usuário ativo', async () => {
    prismaMock.usuario.findUnique.mockResolvedValue({
      id: 10,
      nome: 'Usuário',
      email: 'usuario@teste.com',
      ativo: true
    });
    prismaMock.tokenRecuperacaoSenha.updateMany.mockResolvedValue({ count: 0 });
    prismaMock.tokenRecuperacaoSenha.create.mockResolvedValue({ id: 1 });

    const resposta = await request(app)
      .post('/auth/esqueci-senha')
      .send({ email: 'usuario@teste.com' });

    expect(resposta.status).toBe(200);
    const dados = prismaMock.tokenRecuperacaoSenha.create.mock.calls[0][0].data;
    expect(dados.tokenHash).toMatch(/^[a-f0-9]{64}$/);
    expect(sendEmail).toHaveBeenCalledWith(expect.objectContaining({
      to: 'usuario@teste.com',
      subject: expect.stringContaining('Recuperação de senha')
    }));
    expect(JSON.stringify(dados)).not.toContain('redefinir-senha?token=');
  });

  it('redefine a senha forte e consome o token uma única vez', async () => {
    prismaMock.tokenRecuperacaoSenha.findUnique.mockResolvedValue({
      id: 5,
      tokenHash: 'hash',
      usuarioId: 10,
      usadoEm: null,
      expiraEm: new Date(Date.now() + 10 * 60_000)
    });
    prismaMock.tokenRecuperacaoSenha.updateMany.mockResolvedValue({ count: 1 });
    prismaMock.usuario.update.mockResolvedValue({ id: 10 });

    const resposta = await request(app)
      .post('/auth/redefinir-senha')
      .send({
        token: 'a'.repeat(64),
        novaSenha: 'NovaSenha#123',
        confirmarSenha: 'NovaSenha#123'
      });

    expect(resposta.status).toBe(200);
    const atualizacao = prismaMock.usuario.update.mock.calls[0][0];
    expect(atualizacao.data.senhaPrecisaAlterar).toBe(false);
    expect(await bcrypt.compare('NovaSenha#123', atualizacao.data.senha)).toBe(true);
    expect(prismaMock.tokenRecuperacaoSenha.updateMany).toHaveBeenCalledWith(
      expect.objectContaining({ where: expect.objectContaining({ usadoEm: null }) })
    );
  });

  it('rejeita link expirado ou já utilizado', async () => {
    prismaMock.tokenRecuperacaoSenha.findUnique.mockResolvedValue({
      id: 5,
      usuarioId: 10,
      usadoEm: new Date(),
      expiraEm: new Date(Date.now() + 10 * 60_000)
    });

    const resposta = await request(app)
      .post('/auth/redefinir-senha')
      .send({
        token: 'b'.repeat(64),
        novaSenha: 'NovaSenha#123',
        confirmarSenha: 'NovaSenha#123'
      });

    expect(resposta.status).toBe(400);
    expect(resposta.body.erro).toContain('inválido ou expirado');
    expect(prismaMock.usuario.update).not.toHaveBeenCalled();
  });
});
