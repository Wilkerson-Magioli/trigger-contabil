import { Request, Response } from 'express';
import { prisma } from '../prisma';
import { sendEmail } from '../services/emailService';

export async function criarNotificacao(req: Request, res: Response) {
  try {
    let enviadaEmail = false;

    if (req.body.emailDestino) {
      await sendEmail({
        to: req.body.emailDestino,
        subject: `Trigger Contábil - ${req.body.tipo}`,
        text: req.body.mensagem,
        html: `<h2>${req.body.tipo}</h2><p>${req.body.mensagem}</p>`
      });

      enviadaEmail = true;
    }

    const notificacao = await prisma.notificacao.create({
      data: {
        tipo: req.body.tipo,
        mensagem: req.body.mensagem,
        emailDestino: req.body.emailDestino,
        usuarioId: req.body.usuarioId,
        enviadaEmail
      }
    });

    return res.status(201).json(notificacao);
  } catch (error) {
    return res.status(400).json({
      erro: 'Erro ao criar notificação.',
      detalhes: error
    });
  }
}

export async function listarNotificacoes(req: Request, res: Response) {
  const notificacoes = await prisma.notificacao.findMany({
    orderBy: {
      criadoEm: 'desc'
    }
  });

  return res.json(notificacoes);
}

export async function marcarComoLida(req: Request, res: Response) {
  try {
    const id = Number(req.params.id);

    const notificacao = await prisma.notificacao.update({
      where: { id },
      data: {
        lida: true
      }
    });

    return res.json(notificacao);
  } catch (error) {
    return res.status(400).json({
      erro: 'Erro ao marcar notificação como lida.',
      detalhes: error
    });
  }
}