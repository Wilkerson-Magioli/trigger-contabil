import { Response } from 'express';
import { prisma } from '../prisma';
import { AuthRequest } from '../middlewares/authMiddleware';
import { sendEmail } from '../services/emailService';

export async function criarComunicado(req: AuthRequest, res: Response) {
  try {
    const comunicado = await prisma.comunicado.create({
      data: {
        titulo: req.body.titulo,
        mensagem: req.body.mensagem,
        publico: req.body.publico || 'TODOS_CLIENTES',
        status: req.body.status || 'RASCUNHO',
        criadoPorId: req.usuario!.id
      }
    });

    return res.status(201).json(comunicado);
  } catch (error) {
    return res.status(400).json({
      erro: 'Erro ao criar comunicado.',
      detalhes: error
    });
  }
}

export async function enviarComunicado(req: AuthRequest, res: Response) {
  try {
    const id = Number(req.params.id);

    const comunicado = await prisma.comunicado.findUnique({
      where: { id }
    });

    if (!comunicado) {
      return res.status(404).json({
        erro: 'Comunicado não encontrado.'
      });
    }

    const clientes = await prisma.cliente.findMany({
      where: {
        status: 'ATIVO',
        email: {
          not: ''
        }
      }
    });

    for (const cliente of clientes) {
      await sendEmail({
        to: cliente.email,
        subject: comunicado.titulo,
        text: comunicado.mensagem,
        html: `<h2>${comunicado.titulo}</h2><p>${comunicado.mensagem}</p>`
      });
    }

    const comunicadoAtualizado = await prisma.comunicado.update({
      where: { id },
      data: {
        status: 'ENVIADO',
        enviadoEm: new Date()
      }
    });

    return res.json({
      mensagem: 'Comunicado enviado com sucesso.',
      totalEnviado: clientes.length,
      comunicado: comunicadoAtualizado
    });
  } catch (error) {
    return res.status(400).json({
      erro: 'Erro ao enviar comunicado.',
      detalhes: error
    });
  }
}

export async function listarComunicados(req: AuthRequest, res: Response) {
  const comunicados = await prisma.comunicado.findMany({
    include: {
      criadoPor: true
    },
    orderBy: {
      criadoEm: 'desc'
    }
  });

  return res.json(comunicados);
}

export async function atualizarComunicado(req: AuthRequest, res: Response) {
  try {
    const id = Number(req.params.id);

    const comunicado = await prisma.comunicado.update({
      where: { id },
      data: {
        titulo: req.body.titulo,
        mensagem: req.body.mensagem,
        publico: req.body.publico,
        status: req.body.status
      }
    });

    return res.json(comunicado);
  } catch (error) {
    return res.status(400).json({
      erro: 'Erro ao atualizar comunicado.',
      detalhes: error
    });
  }
}