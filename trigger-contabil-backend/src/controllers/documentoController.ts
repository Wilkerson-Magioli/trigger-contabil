import { Response } from 'express';
import { Prisma, TipoNotificacao } from '@prisma/client';

import { prisma } from '../prisma';
import { AuthRequest } from '../middlewares/authMiddleware';
import { criarNotificacaoAutomatica } from '../services/notificacaoAutomaticaService';

function tipoDocumentoNormalizado(tipo?: string | null) {
  const tipoRecebido = String(tipo || '').trim().toUpperCase();

  if (tipoRecebido === 'ENVIADO_PARA_CLIENTE') {
    return 'ENVIADO_PARA_CLIENTE';
  }

  if (tipoRecebido === 'ENVIADO_PELO_CLIENTE') {
    return 'ENVIADO_PELO_CLIENTE';
  }

  return 'INTERNO';
}

function dataOpcional(data?: string | null) {
  if (!data) return undefined;

  const dataConvertida = new Date(data);

  if (Number.isNaN(dataConvertida.getTime())) {
    return undefined;
  }

  return dataConvertida;
}

function caminhoArquivo(file?: Express.Multer.File) {
  if (!file) return undefined;

  return file.path || file.filename || file.originalname;
}

function nomeCliente(cliente: {
  nome?: string | null;
  razaoSocial?: string | null;
  nomeFantasia?: string | null;
}) {
  return (
    cliente.nome ||
    cliente.razaoSocial ||
    cliente.nomeFantasia ||
    'Cliente'
  );
}

async function criarAcompanhamentosDocumento(params: {
  documentoId: number;
  documentoNome: string;
  tipoDocumento: string;
  cliente: {
    id: number;
    nome?: string | null;
    razaoSocial?: string | null;
    nomeFantasia?: string | null;
    email?: string | null;
  };
  usuarioId: number;
}) {
  const { documentoNome, tipoDocumento, cliente, usuarioId } = params;

  try {
    const usuarioLogado = await prisma.usuario.findUnique({
      where: {
        id: usuarioId
      }
    });

    const clienteNome = nomeCliente(cliente);

    if (tipoDocumento === 'ENVIADO_PARA_CLIENTE') {
      if (cliente.email) {
        await criarNotificacaoAutomatica({
          tipo: TipoNotificacao.DOCUMENTO,
          emailDestino: cliente.email,
          nomeDestino: clienteNome,
          tituloEmail: `Novo documento disponível: ${documentoNome}`,
          mensagem: `Um novo documento foi enviado para o cliente ${clienteNome}: ${documentoNome}.`,
          usuarioId
        });
      }

      await prisma.tarefa.create({
        data: {
          titulo: `Acompanhar documento enviado: ${documentoNome}`,
          descricao: `Documento enviado para o cliente ${clienteNome}. Acompanhar recebimento e retorno, se necessário.`,
          status: 'A_FAZER',
          prioridade: 'MEDIA',
          clienteId: cliente.id,
          responsavelId: usuarioId,
          criadoPorId: usuarioId
        }
      });
    }

    if (tipoDocumento === 'INTERNO') {
      if (usuarioLogado?.email) {
        await criarNotificacaoAutomatica({
          tipo: TipoNotificacao.DOCUMENTO,
          emailDestino: usuarioLogado.email,
          nomeDestino: usuarioLogado.nome || 'Funcionário',
          tituloEmail: `Documento interno cadastrado: ${documentoNome}`,
          mensagem: `Um novo documento interno foi cadastrado no Trigger Contábil: ${documentoNome}.`,
          usuarioId
        });
      }

      await prisma.tarefa.create({
        data: {
          titulo: `Analisar documento interno: ${documentoNome}`,
          descricao:
            'Documento interno cadastrado no sistema. Verificar, classificar e dar andamento, se necessário.',
          status: 'A_FAZER',
          prioridade: 'MEDIA',
          clienteId: cliente.id,
          responsavelId: usuarioId,
          criadoPorId: usuarioId
        }
      });
    }
  } catch (error) {
    console.error('DOCUMENTO CRIADO, MAS FALHOU AO GERAR ACOMPANHAMENTOS:', error);
  }
}

export async function criarDocumento(req: AuthRequest, res: Response) {
  try {
    const file = req.file;
    const clienteId = Number(req.body.clienteId);

    if (!clienteId || Number.isNaN(clienteId)) {
      return res.status(400).json({
        erro: 'Cliente é obrigatório para cadastrar documento.'
      });
    }

    const cliente = await prisma.cliente.findUnique({
      where: {
        id: clienteId
      }
    });

    if (!cliente) {
      return res.status(404).json({
        erro: 'Cliente não encontrado.'
      });
    }

    const tipoDocumento = tipoDocumentoNormalizado(req.body.tipo);
    const vencimento = dataOpcional(req.body.vencimento);
    const arquivoSalvo = caminhoArquivo(file);

    const documento = await prisma.documento.create({
      data: {
        nome: req.body.nome || file?.originalname || 'Documento sem nome',
        arquivo: arquivoSalvo || '',
        tipo: tipoDocumento,
        status: req.body.status || 'PENDENTE',
        vencimento,
        clienteId: cliente.id
      },
      include: {
        cliente: true
      }
    });

    await criarAcompanhamentosDocumento({
      documentoId: documento.id,
      documentoNome: documento.nome,
      tipoDocumento,
      cliente,
      usuarioId: req.usuario!.id
    });

    return res.status(201).json(documento);
  } catch (error) {
    console.error('ERRO AO CRIAR DOCUMENTO:', error);

    return res.status(400).json({
      erro: 'Erro ao criar documento.',
      detalhes: error instanceof Error ? error.message : error
    });
  }
}

export async function listarDocumentos(req: AuthRequest, res: Response) {
  try {
    const documentos = await prisma.documento.findMany({
      include: {
        cliente: true
      },
      orderBy: {
        criadoEm: 'desc'
      }
    });

    return res.json(documentos);
  } catch (error) {
    return res.status(400).json({
      erro: 'Erro ao listar documentos.',
      detalhes: error instanceof Error ? error.message : error
    });
  }
}

export async function atualizarDocumento(req: AuthRequest, res: Response) {
  try {
    const id = Number(req.params.id);

    if (!id || Number.isNaN(id)) {
      return res.status(400).json({
        erro: 'ID do documento inválido.'
      });
    }

    const documentoAtual = await prisma.documento.findUnique({
      where: {
        id
      }
    });

    if (!documentoAtual) {
      return res.status(404).json({
        erro: 'Documento não encontrado.'
      });
    }

    const dadosAtualizacao: any = {};
    
    if (req.body.nome !== undefined) {
      dadosAtualizacao.nome = String(req.body.nome || documentoAtual.nome);
    }

    if (req.body.tipo !== undefined) {
      dadosAtualizacao.tipo = tipoDocumentoNormalizado(req.body.tipo);
    }

    if (req.body.status !== undefined) {
      dadosAtualizacao.status = String(req.body.status || documentoAtual.status);
    }

    if (req.body.vencimento) {
      dadosAtualizacao.vencimento = dataOpcional(req.body.vencimento);
    }

    const arquivoSalvo = caminhoArquivo(req.file);

    if (arquivoSalvo) {
      dadosAtualizacao.arquivo = arquivoSalvo;
    }

    if (req.body.clienteId !== undefined) {
      const clienteId = Number(req.body.clienteId);

      if (!clienteId || Number.isNaN(clienteId)) {
        return res.status(400).json({
          erro: 'Cliente inválido.'
        });
      }

      const cliente = await prisma.cliente.findUnique({
        where: {
          id: clienteId
        }
      });

      if (!cliente) {
        return res.status(404).json({
          erro: 'Cliente não encontrado.'
        });
      }

      dadosAtualizacao.cliente = {
        connect: {
          id: clienteId
        }
      };
    }

    const documento = await prisma.documento.update({
      where: {
        id
      },
      data: dadosAtualizacao,
      include: {
        cliente: true
      }
    });

    return res.json(documento);
  } catch (error) {
    console.error('ERRO AO ATUALIZAR DOCUMENTO:', error);

    return res.status(400).json({
      erro: 'Erro ao atualizar documento.',
      detalhes: error instanceof Error ? error.message : error
    });
  }
}

export async function excluirDocumento(req: AuthRequest, res: Response) {
  try {
    const id = Number(req.params.id);

    if (!id || Number.isNaN(id)) {
      return res.status(400).json({
        erro: 'ID do documento inválido.'
      });
    }

    await prisma.documento.delete({
      where: {
        id
      }
    });

    return res.json({
      mensagem: 'Documento excluído com sucesso.'
    });
  } catch (error) {
    return res.status(400).json({
      erro: 'Erro ao excluir documento.',
      detalhes: error instanceof Error ? error.message : error
    });
  }
}
