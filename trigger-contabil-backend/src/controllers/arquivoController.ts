import { Response } from 'express';
import { TipoDocumento, TipoNotificacao } from '@prisma/client';

import { prisma } from '../prisma';
import { AuthRequest } from '../middlewares/authMiddleware';
import { criarNotificacaoAutomatica } from '../services/notificacaoAutomaticaService';
import { salvarArquivo } from '../services/storageService';
import { validarClienteDoTenant } from '../services/tenantReferenceService';

export async function importarArquivo(req: AuthRequest, res: Response) {
  try {
    const file = req.file;

    if (!file) {
      return res.status(400).json({ erro: 'Arquivo não enviado.' });
    }

    await validarClienteDoTenant(req.body.clienteId ? Number(req.body.clienteId) : undefined);

    const caminho = await salvarArquivo(file);

    const importacao = await prisma.importacao.create({
      data: {
        organizacaoId: req.usuario!.organizacaoId,
        nomeArquivo: file.originalname,
        caminho,
        tipo: 'OUTROS',
        status: 'CONCLUIDO',
        origem: 'IMPORTACAO',
        clienteId: req.body.clienteId
          ? Number(req.body.clienteId)
          : undefined
      },
      include: {
        cliente: true
      }
    });

    return res.status(201).json(importacao);
  } catch (error) {
    console.error('ERRO AO IMPORTAR ARQUIVO:', error);

    return res.status(400).json({
      erro: 'Erro ao importar arquivo.',
      detalhes: error instanceof Error ? error.message : error
    });
  }
}

export async function listarImportacoes(req: AuthRequest, res: Response) {
  try {
    const importacoes = await prisma.importacao.findMany({
      include: {
        cliente: true
      },
      orderBy: {
        criadoEm: 'desc'
      }
    });

    return res.json(importacoes);
  } catch (error) {
    return res.status(400).json({
      erro: 'Erro ao listar importações.',
      detalhes: error instanceof Error ? error.message : error
    });
  }
}

export async function enviarArquivoParaCliente(
  req: AuthRequest,
  res: Response
) {
  try {
    const file = req.file;

    if (!file) {
      return res.status(400).json({ erro: 'Arquivo não enviado.' });
    }

    if (!req.body.clienteId) {
      return res.status(400).json({ erro: 'Cliente não informado.' });
    }

    if (!req.usuario?.id) {
      return res.status(401).json({
        erro: 'Usuário não autenticado. Faça login novamente.'
      });
    }

    const cliente = await prisma.cliente.findUnique({
      where: {
        id: Number(req.body.clienteId)
      }
    });

    if (!cliente) {
      return res.status(404).json({ erro: 'Cliente não encontrado.' });
    }

    const caminho = await salvarArquivo(file);

    const documento = await prisma.documento.create({
      data: {
        organizacaoId: req.usuario!.organizacaoId,
        nome: req.body.nome || file.originalname,
        arquivo: caminho,
        tipo: TipoDocumento.ENVIADO_PARA_CLIENTE,
        status: 'PENDENTE',
        clienteId: cliente.id
      }
    });

    const importacao = await prisma.importacao.create({
      data: {
        organizacaoId: req.usuario!.organizacaoId,
        nomeArquivo: file.originalname,
        caminho,
        tipo: 'OUTROS',
        status: 'CONCLUIDO',
        origem: 'EXPORTACAO',
        clienteId: cliente.id
      },
      include: {
        cliente: true
      }
    });

    await criarNotificacaoAutomatica({
      tipo: TipoNotificacao.DOCUMENTO,
      emailDestino: cliente.email,
      nomeDestino: cliente.nome,
      tituloEmail: `Novo arquivo disponível: ${documento.nome}`,
      mensagem: `O escritório enviou um novo arquivo para o cliente ${cliente.nome}: ${documento.nome}.`,
      usuarioId: req.usuario.id
    });

    await prisma.tarefa.create({
      data: {
        organizacaoId: req.usuario!.organizacaoId,
        titulo: `Acompanhar arquivo enviado: ${documento.nome}`,
        descricao: `Arquivo exportado para o cliente ${cliente.nome}. Verificar se houve retorno ou confirmação.`,
        status: 'A_FAZER',
        prioridade: 'MEDIA',
        clienteId: cliente.id,
        responsavelId: req.usuario.id,
        criadoPorId: req.usuario.id
      }
    });

    return res.status(201).json({
      mensagem: 'Arquivo enviado para o cliente com sucesso.',
      documento,
      importacao
    });
  } catch (error) {
    console.error('ERRO AO ENVIAR ARQUIVO PARA CLIENTE:', error);

    return res.status(400).json({
      erro: 'Erro ao enviar arquivo para cliente.',
      detalhes: error instanceof Error ? error.message : error
    });
  }
}

export async function excluirImportacao(req: AuthRequest, res: Response) {
  try {
    await prisma.importacao.delete({
      where: {
        id: Number(req.params.id)
      }
    });

    return res.json({
      mensagem: 'Registro excluído com sucesso.'
    });
  } catch (error) {
    return res.status(400).json({
      erro: 'Erro ao excluir registro.',
      detalhes: error instanceof Error ? error.message : error
    });
  }
}
