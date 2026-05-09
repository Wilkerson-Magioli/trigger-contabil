import { Request, Response } from 'express';
import { prisma } from '../prisma';
import { sendEmail } from '../services/emailService';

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
        vencimento: req.body.vencimento ? new Date(req.body.vencimento) : undefined,
        clienteId: req.body.clienteId ? Number(req.body.clienteId) : undefined
      },
      include: {
        cliente: true
      }
    });

    if (documento.tipo === 'ENVIADO_PARA_CLIENTE' && documento.cliente?.email) {
      await sendEmail({
        to: documento.cliente.email,
        subject: `Novo documento disponível: ${documento.nome}`,
        text: `Um novo documento foi enviado para você no Trigger Contábil: ${documento.nome}`,
        html: `<h2>Novo documento disponível</h2><p>${documento.nome}</p>`
      });
    }

    return res.status(201).json(documento);
  } catch (error) {
    return res.status(400).json({
      erro: 'Erro ao criar documento.',
      detalhes: error
    });
  }
}

export async function listarDocumentos(req: Request, res: Response) {
  const documentos = await prisma.documento.findMany({
    include: {
      cliente: true
    },
    orderBy: {
      criadoEm: 'desc'
    }
  });

  return res.json(documentos);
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
        vencimento: req.body.vencimento ? new Date(req.body.vencimento) : undefined,
        clienteId: req.body.clienteId
      }
    });

    return res.json(documento);
  } catch (error) {
    return res.status(400).json({
      erro: 'Erro ao atualizar documento.',
      detalhes: error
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
      detalhes: error
    });
  }
}