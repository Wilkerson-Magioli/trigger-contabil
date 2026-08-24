import { Response } from 'express';
import { Prisma, TipoNotificacao } from '@prisma/client';

import { prisma } from '../prisma';
import { AuthRequest } from '../middlewares/authMiddleware';
import { criarNotificacaoAutomatica } from '../services/notificacaoAutomaticaService';
import { salvarArquivo } from '../services/storageService';
import { validarClienteDoTenant } from '../services/tenantReferenceService';
import {
  normalizarTipoDocumento,
  normalizarVencimento
} from '../utils/documento';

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
      where: { id: clienteId }
    });

    if (!cliente) {
      return res.status(404).json({
        erro: 'Cliente não encontrado.'
      });
    }

    const tipoDocumento = normalizarTipoDocumento(req.body.tipo);

    const arquivo = file ? await salvarArquivo(file) : '';

    const documento = await prisma.documento.create({
      data: {
        organizacaoId: req.usuario!.organizacaoId,
        nome: req.body.nome || file?.originalname || 'Documento sem nome',
        arquivo,
        tipo: tipoDocumento,
        status: req.body.status || 'PENDENTE',
        vencimento: normalizarVencimento(req.body.vencimento),
        clienteId: cliente.id
      },
      include: {
        cliente: true
      }
    });

    try {
      if (tipoDocumento === 'ENVIADO_PARA_CLIENTE') {
        console.log('ENVIANDO NOTIFICAÇÃO DO DOCUMENTO...');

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
            organizacaoId: req.usuario!.organizacaoId,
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
        await prisma.tarefa.create({
          data: {
            organizacaoId: req.usuario!.organizacaoId,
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
    } catch (error) {
      console.error('Documento criado, mas houve erro em notificação/tarefa:', error);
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

    const documentoExistente = await prisma.documento.findUnique({
      where: { id }
    });

    if (!documentoExistente) {
      return res.status(404).json({
        erro: 'Documento não encontrado.'
      });
    }

    const clienteId = req.body.clienteId ? Number(req.body.clienteId) : undefined;
    await validarClienteDoTenant(clienteId);
    const file = req.file;
    const arquivo = file ? await salvarArquivo(file) : '';

    const dadosAtualizacao: Prisma.DocumentoUpdateInput = {};

    if (req.body.nome) dadosAtualizacao.nome = req.body.nome;
    if (req.body.status) dadosAtualizacao.status = req.body.status;
    if (req.body.tipo) dadosAtualizacao.tipo = normalizarTipoDocumento(req.body.tipo);
    if (Object.prototype.hasOwnProperty.call(req.body, 'vencimento')) {
      dadosAtualizacao.vencimento = normalizarVencimento(req.body.vencimento);
    }
    if (arquivo) dadosAtualizacao.arquivo = arquivo;

    if (clienteId && !Number.isNaN(clienteId)) {
      dadosAtualizacao.cliente = {
        connect: { id: clienteId }
      };
    }

    const documento = await prisma.documento.update({
      where: { id },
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
