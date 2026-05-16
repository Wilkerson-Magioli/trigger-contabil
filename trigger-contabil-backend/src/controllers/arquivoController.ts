import { Request, Response } from 'express';
import { TipoNotificacao } from '@prisma/client';

import { prisma } from '../prisma';
import { criarNotificacaoAutomatica } from '../services/notificacaoAutomaticaService';

export async function importarArquivo(req: Request, res: Response) {
  try {
    const file = req.file;

    if (!file) {
      return res.status(400).json({ erro: 'Arquivo não enviado.' });
    }

    const importacao = await prisma.importacao.create({
      data: {
        nomeArquivo: file.originalname,
        caminho: file.path,
        tipo: 'OUTROS',
        status: 'CONCLUIDO',
        origem: 'IMPORTACAO',
        clienteId: req.body.clienteId ? Number(req.body.clienteId) : undefined
      },
      include: { cliente: true }
    });

    return res.status(201).json(importacao);
  } catch (error) {
    return res.status(400).json({
      erro: 'Erro ao importar arquivo.',
      detalhes: error
    });
  }
}

export async function listarImportacoes(req: Request, res: Response) {
  try {
    const importacoes = await prisma.importacao.findMany({
      include: { cliente: true },
      orderBy: { criadoEm: 'desc' }
    });

    return res.json(importacoes);
  } catch (error) {
    return res.status(400).json({
      erro: 'Erro ao listar importações.',
      detalhes: error
    });
  }
}

export async function enviarArquivoParaCliente(req: Request, res: Response) {
  try {
    const file = req.file;

    if (!file) {
      return res.status(400).json({ erro: 'Arquivo não enviado.' });
    }

    if (!req.body.clienteId) {
      return res.status(400).json({ erro: 'Cliente não informado.' });
    }

    const cliente = await prisma.cliente.findUnique({
      where: { id: Number(req.body.clienteId) }
    });

    if (!cliente) {
      return res.status(404).json({ erro: 'Cliente não encontrado.' });
    }

    const documento = await prisma.documento.create({
      data: {
        nome: req.body.nome || file.originalname,
        descricao: req.body.descricao,
        caminho: file.path,
        tipo: 'ENVIADO_PARA_CLIENTE',
        status: 'ENVIADO',
        clienteId: cliente.id
      }
    });

    const importacao = await prisma.importacao.create({
      data: {
        nomeArquivo: file.originalname,
        caminho: file.path,
        tipo: 'OUTROS',
        status: 'CONCLUIDO',
        origem: 'EXPORTACAO',
        clienteId: cliente.id
      },
      include: { cliente: true }
    });

    if (cliente.email) {
      await criarNotificacaoAutomatica({
        tipo: TipoNotificacao.DOCUMENTO,
        emailDestino: cliente.email,
        nomeDestino: cliente.nome,
        tituloEmail: `Novo arquivo disponível: ${documento.nome}`,
        mensagem: `O escritório enviou um novo arquivo para você no Trigger Contábil: ${documento.nome}.`
      });
    }

    return res.status(201).json({
      mensagem: 'Arquivo enviado para o cliente com sucesso.',
      documento,
      importacao
    });
  } catch (error) {
    return res.status(400).json({
      erro: 'Erro ao enviar arquivo para cliente.',
      detalhes: error
    });
  }
}

export async function excluirImportacao(req: Request, res: Response) {
  try {
    await prisma.importacao.delete({
      where: { id: Number(req.params.id) }
    });

    return res.json({ mensagem: 'Registro excluído com sucesso.' });
  } catch (error) {
    return res.status(400).json({
      erro: 'Erro ao excluir registro.',
      detalhes: error
    });
  }
}