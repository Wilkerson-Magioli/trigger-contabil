import { Request, Response } from 'express';
import { prisma } from '../prisma';
import { sendEmail } from '../services/emailService';

export async function importarArquivo(req: Request, res: Response) {
  try {
    const file = req.file;

    if (!file) {
      return res.status(400).json({
        erro: 'Arquivo não enviado.'
      });
    }

    const importacao = await prisma.importacao.create({
      data: {
        nomeArquivo: file.originalname,
        caminho: file.path,
        tipo: req.body.tipo || 'OUTROS',
        status: 'CONCLUIDO',
        origem: req.body.origem,
        clienteId: req.body.clienteId ? Number(req.body.clienteId) : undefined
      },
      include: {
        cliente: true
      }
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
  const importacoes = await prisma.importacao.findMany({
    include: {
      cliente: true
    },
    orderBy: {
      criadoEm: 'desc'
    }
  });

  return res.json(importacoes);
}

export async function enviarArquivoParaCliente(req: Request, res: Response) {
  try {
    const file = req.file;

    if (!file) {
      return res.status(400).json({
        erro: 'Arquivo não enviado.'
      });
    }

    const cliente = await prisma.cliente.findUnique({
      where: {
        id: Number(req.body.clienteId)
      }
    });

    if (!cliente) {
      return res.status(404).json({
        erro: 'Cliente não encontrado.'
      });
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

    await sendEmail({
      to: cliente.email,
      subject: `Novo documento disponível: ${documento.nome}`,
      text: `O escritório enviou um novo documento para você: ${documento.nome}`,
      html: `<h2>Novo documento disponível</h2><p>${documento.nome}</p>`
    });

    return res.status(201).json({
      mensagem: 'Arquivo enviado para o cliente com sucesso.',
      documento
    });
  } catch (error) {
    return res.status(400).json({
      erro: 'Erro ao enviar arquivo para cliente.',
      detalhes: error
    });
  }
}