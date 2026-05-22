import { Response } from 'express';
import { TipoNotificacao } from '@prisma/client';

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

    const documento = await prisma.documento.create({
      data: {
        nome: req.body.nome || file?.originalname || 'Documento sem nome',
        arquivo: file?.path || file?.filename || '',
        tipo: tipoDocumento,
        status: req.body.status || 'PENDENTE',
        vencimento,
        clienteId: cliente.id
      },
      include: {
        cliente: true
      }
    });

    const usuarioLogado = await prisma.usuario.findUnique({
      where: {
        id: req.usuario!.id
      }
    });

    if (tipoDocumento === 'ENVIADO_PARA_CLIENTE') {
      await criarNotificacaoAutomatica({
        tipo: TipoNotificacao.DOCUMENTO,
        emailDestino: cliente.email,
        nomeDestino: cliente.nome,
        tituloEmail: `Novo documento disponível: ${documento.nome}`,
        mensagem: `Um novo documento foi enviado para o cliente ${cliente.nome}: ${documento.nome}.`,
        usuarioId: req.usuario!.id
      });

      await prisma.tarefa.create({
        data: {
          titulo: `Acompanhar documento enviado: ${documento.nome}`,
          descricao: `Documento enviado para o cliente ${cliente.nome}. Acompanhar recebimento e retorno, se necessário.`,
          status: 'A_FAZER',
          prioridade: 'MEDIA',
          clienteId: cliente.id,
          responsavelId: req.usuario!.id,
          criadoPorId: req.usuario!.id
        }
      });
    }

    if (tipoDocumento === 'INTERNO') {
      await criarNotificacaoAutomatica({
        tipo: TipoNotificacao.DOCUMENTO,
        emailDestino: usuarioLogado?.email || null,
        nomeDestino: usuarioLogado?.nome || 'Funcionário',
        tituloEmail: `Documento interno cadastrado: ${documento.nome}`,
        mensagem: `Um novo documento interno foi cadastrado no Trigger Contábil: ${documento.nome}.`,
        usuarioId: req.usuario!.id
      });

      await prisma.tarefa.create({
        data: {
          titulo: `Analisar documento interno: ${documento.nome}`,
          descricao:
            'Documento interno cadastrado no sistema. Verificar, classificar e dar andamento, se necessário.',
          status: 'A_FAZER',
          prioridade: 'MEDIA',
          clienteId: cliente.id,
          responsavelId: req.usuario!.id,
          criadoPorId: req.usuario!.id
        }
      });
    }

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

    const clienteId = req.body.clienteId
      ? Number(req.body.clienteId)
      : undefined;

    const file = req.file;
    const tipoDocumento = req.body.tipo
      ? tipoDocumentoNormalizado(req.body.tipo)
      : undefined;

    const documento = await prisma.documento.update({
      where: {
        id
      },
      data: {
        nome: req.body.nome,
        arquivo: file?.path || file?.filename || undefined,
        tipo: tipoDocumento,
        status: req.body.status,
        vencimento: dataOpcional(req.body.vencimento),
        clienteId
      },
      include: {
        cliente: true
      }
    });

    return res.json(documento);
  } catch (error) {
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
