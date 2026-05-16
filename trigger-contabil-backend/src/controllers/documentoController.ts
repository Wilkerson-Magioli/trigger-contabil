import { Request, Response } from 'express';
import { TipoNotificacao } from '@prisma/client';

import { prisma } from '../prisma';
import {
  criarNotificacaoAutomatica,
  notificarFuncionarios
} from '../services/notificacaoAutomaticaService';

function tipoDocumentoNormalizado(tipo?: string | null) {
  return String(tipo || '').trim().toUpperCase();
}

export async function criarDocumento(req: Request, res: Response) {
  try {
    const file = req.file;

    const documento = await prisma.documento.create({
      data: {
        nome: req.body.nome || file?.originalname,
        descricao: req.body.descricao,
        caminho: file?.path,
        tipo: req.body.tipo || 'INTERNO',
        status: req.body.status || 'PENDENTE',
        vencimento: req.body.vencimento
          ? new Date(req.body.vencimento)
          : undefined,
        clienteId: req.body.clienteId
          ? Number(req.body.clienteId)
          : undefined
      },
      include: {
        cliente: true
      }
    });

    const tipoDocumento = tipoDocumentoNormalizado(documento.tipo);

    if (
      tipoDocumento === 'ENVIADO_PARA_CLIENTE' &&
      documento.cliente?.email
    ) {
      await criarNotificacaoAutomatica({
        tipo: TipoNotificacao.DOCUMENTO,
        emailDestino: documento.cliente.email,
        nomeDestino: documento.cliente.nome,
        tituloEmail: `Novo documento disponível: ${documento.nome}`,
        mensagem: `Um novo documento foi enviado para você no Trigger Contábil: ${documento.nome}.`
      });
    }

    if (tipoDocumento === 'ENVIADO_PELO_CLIENTE') {
      await notificarFuncionarios({
        tipo: TipoNotificacao.DOCUMENTO,
        tituloEmail: `Novo documento enviado pelo cliente: ${documento.nome}`,
        mensagem: `O cliente ${documento.cliente?.nome || 'Cliente'} enviou um novo documento no Trigger Contábil: ${documento.nome}.`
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

export async function listarDocumentos(req: Request, res: Response) {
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

export async function atualizarDocumento(req: Request, res: Response) {
  try {
    const id = Number(req.params.id);

    const documento = await prisma.documento.update({
      where: { id },
      data: {
        nome: req.body.nome,
        descricao: req.body.descricao,
        tipo: req.body.tipo,
        status: req.body.status,
        vencimento: req.body.vencimento
          ? new Date(req.body.vencimento)
          : undefined,
        clienteId: req.body.clienteId
          ? Number(req.body.clienteId)
          : undefined
      },
      include: {
        cliente: true
      }
    });

    const tipoDocumento = tipoDocumentoNormalizado(documento.tipo);

    if (
      tipoDocumento === 'ENVIADO_PARA_CLIENTE' &&
      documento.cliente?.email
    ) {
      await criarNotificacaoAutomatica({
        tipo: TipoNotificacao.DOCUMENTO,
        emailDestino: documento.cliente.email,
        nomeDestino: documento.cliente.nome,
        tituloEmail: `Documento atualizado: ${documento.nome}`,
        mensagem: `Um documento disponível para você foi atualizado no Trigger Contábil: ${documento.nome}.`
      });
    }

    if (tipoDocumento === 'ENVIADO_PELO_CLIENTE') {
      await notificarFuncionarios({
        tipo: TipoNotificacao.DOCUMENTO,
        tituloEmail: `Documento enviado pelo cliente atualizado: ${documento.nome}`,
        mensagem: `Um documento enviado pelo cliente ${documento.cliente?.nome || 'Cliente'} foi atualizado no Trigger Contábil: ${documento.nome}.`
      });
    }

    return res.json(documento);
  } catch (error) {
    return res.status(400).json({
      erro: 'Erro ao atualizar documento.',
      detalhes: error instanceof Error ? error.message : error
    });
  }
}

export async function excluirDocumento(req: Request, res: Response) {
  try {
    const id = Number(req.params.id);

    await prisma.documento.delete({
      where: { id }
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