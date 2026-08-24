import request from 'supertest';
import { TipoAcesso, TipoDocumento, TipoNotificacao } from '@prisma/client';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { prismaMock } from './helpers/prismaMock';
import { tokenDeTeste } from './helpers/auth';

const { criarNotificacaoMock, salvarArquivoMock } = vi.hoisted(() => ({
  criarNotificacaoMock: vi.fn(),
  salvarArquivoMock: vi.fn()
}));

vi.mock('../src/prisma', async () => {
  const { prismaMock } = await import('./helpers/prismaMock');
  return { prisma: prismaMock, prismaSemEscopo: prismaMock };
});
vi.mock('../src/services/notificacaoAutomaticaService', () => ({
  criarNotificacaoAutomatica: criarNotificacaoMock,
  notificarFuncionarios: vi.fn()
}));
vi.mock('../src/services/storageService', () => ({
  salvarArquivo: salvarArquivoMock,
  chaveDoArquivo: vi.fn(),
  urlTemporariaArquivo: vi.fn()
}));

import app from '../src/app';

describe('Documentos e automações', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    salvarArquivoMock.mockResolvedValue('arquivo-de-teste.pdf');
    criarNotificacaoMock.mockResolvedValue({ id: 1 });
  });

  it('cria documento para cliente, notifica e gera tarefa de acompanhamento', async () => {
    const token = tokenDeTeste(TipoAcesso.FUNCIONARIO, 5);
    const cliente = {
      id: 7,
      nome: 'Cliente Teste',
      email: 'cliente@teste.com'
    };
    prismaMock.cliente.findUnique.mockResolvedValue(cliente);
    prismaMock.documento.create.mockResolvedValue({
      id: 30,
      nome: 'Certidão',
      arquivo: 'arquivo-de-teste.pdf',
      tipo: TipoDocumento.ENVIADO_PARA_CLIENTE,
      status: 'PENDENTE',
      clienteId: 7,
      cliente
    });
    prismaMock.tarefa.create.mockResolvedValue({ id: 50 });

    const resposta = await request(app)
      .post('/documentos')
      .set('Authorization', `Bearer ${token}`)
      .field('nome', 'Certidão')
      .field('clienteId', '7')
      .field('tipo', TipoDocumento.ENVIADO_PARA_CLIENTE)
      .attach('arquivo', Buffer.from('conteudo'), 'certidao.pdf');

    expect(resposta.status).toBe(201);
    expect(salvarArquivoMock).toHaveBeenCalledOnce();
    expect(prismaMock.documento.create).toHaveBeenCalledWith({
      data: expect.objectContaining({
        organizacaoId: 1,
        clienteId: 7,
        tipo: TipoDocumento.ENVIADO_PARA_CLIENTE,
        arquivo: 'arquivo-de-teste.pdf'
      }),
      include: { cliente: true }
    });
    expect(criarNotificacaoMock).toHaveBeenCalledWith(
      expect.objectContaining({
        tipo: TipoNotificacao.DOCUMENTO,
        emailDestino: 'cliente@teste.com'
      })
    );
    expect(prismaMock.tarefa.create).toHaveBeenCalledWith({
      data: expect.objectContaining({
        clienteId: 7,
        responsavelId: 5,
        criadoPorId: 5
      })
    });
  });

  it('envio do portal fica vinculado ao cliente e cria notificações e tarefa', async () => {
    const token = tokenDeTeste(TipoAcesso.CLIENTE, 40);
    const cliente = {
      id: 7,
      usuarioId: 40,
      nome: 'Cliente Teste',
      email: 'cliente@teste.com'
    };
    prismaMock.cliente.findUnique.mockResolvedValue(cliente);
    prismaMock.usuario.findFirst.mockResolvedValue({
      id: 5,
      nome: 'Funcionário',
      email: 'funcionario@teste.com'
    });
    prismaMock.documento.create.mockResolvedValue({
      id: 31,
      nome: 'Extrato bancário',
      arquivo: 'arquivo-de-teste.pdf',
      tipo: TipoDocumento.ENVIADO_PELO_CLIENTE,
      status: 'ENVIADO',
      clienteId: 7
    });
    prismaMock.tarefa.create.mockResolvedValue({
      id: 51,
      titulo: 'Analisar documento recebido: Extrato bancário',
      responsavel: {
        id: 5,
        nome: 'Funcionário',
        email: 'funcionario@teste.com'
      },
      cliente
    });

    const resposta = await request(app)
      .post('/portal-cliente/documentos/enviar')
      .set('Authorization', `Bearer ${token}`)
      .field('nome', 'Extrato bancário')
      .attach('arquivo', Buffer.from('conteudo'), 'extrato.pdf');

    expect(resposta.status).toBe(201);
    expect(prismaMock.documento.create).toHaveBeenCalledWith({
      data: expect.objectContaining({
        clienteId: 7,
        tipo: TipoDocumento.ENVIADO_PELO_CLIENTE,
        status: 'ENVIADO'
      })
    });
    expect(criarNotificacaoMock).toHaveBeenCalledTimes(3);
    expect(prismaMock.tarefa.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          organizacaoId: 1,
          clienteId: 7,
          responsavelId: 5,
          criadoPorId: 5
        })
      })
    );
  });

  it('preserva o tenant depois do middleware de upload ao importar arquivo', async () => {
    const token = tokenDeTeste(TipoAcesso.FUNCIONARIO, 9, 'admin@magioli.com', undefined, 2);
    prismaMock.importacao.create.mockResolvedValue({ id: 60, organizacaoId: 2 });

    const resposta = await request(app)
      .post('/arquivos')
      .set('Authorization', `Bearer ${token}`)
      .attach('arquivo', Buffer.from('conteudo'), 'arquivo.pdf');

    expect(resposta.status).toBe(201);
    expect(prismaMock.importacao.create).toHaveBeenCalledWith(expect.objectContaining({
      data: expect.objectContaining({ organizacaoId: 2 })
    }));
  });

  it('preserva o tenant ao exportar arquivo para cliente', async () => {
    const token = tokenDeTeste(TipoAcesso.FUNCIONARIO, 9, 'admin@magioli.com', undefined, 2);
    prismaMock.cliente.findUnique.mockResolvedValue({ id: 16, nome: 'Cliente B', email: 'cliente@b.com' });
    prismaMock.documento.create.mockResolvedValue({ id: 61, nome: 'Arquivo B', organizacaoId: 2 });
    prismaMock.importacao.create.mockResolvedValue({ id: 62, organizacaoId: 2 });
    prismaMock.tarefa.create.mockResolvedValue({ id: 63, organizacaoId: 2 });

    const resposta = await request(app)
      .post('/arquivos/enviar-cliente')
      .set('Authorization', `Bearer ${token}`)
      .field('clienteId', '16')
      .field('nome', 'Arquivo B')
      .attach('arquivo', Buffer.from('conteudo'), 'arquivo-b.pdf');

    expect(resposta.status).toBe(201);
    expect(prismaMock.documento.create).toHaveBeenCalledWith(expect.objectContaining({
      data: expect.objectContaining({ organizacaoId: 2, clienteId: 16 })
    }));
    expect(prismaMock.importacao.create).toHaveBeenCalledWith(expect.objectContaining({
      data: expect.objectContaining({ organizacaoId: 2, clienteId: 16 })
    }));
  });
});
