import { Response } from 'express';
import { TipoNotificacao } from '@prisma/client';

import { prisma } from '../prisma';
import { sendEmail } from '../services/emailService';
import { AuthRequest } from '../middlewares/authMiddleware';

function normalizarTipo(tipo: string): TipoNotificacao {
  const tipoUpper = String(tipo || '')
    .trim()
    .toUpperCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

  if (tipoUpper === 'PRAZO') return TipoNotificacao.PRAZO;
  if (tipoUpper === 'FINANCEIRO') return TipoNotificacao.FINANCEIRO;
  if (tipoUpper === 'SISTEMA') return TipoNotificacao.SISTEMA;
  if (tipoUpper === 'DOCUMENTO') return TipoNotificacao.DOCUMENTO;
  if (tipoUpper === 'TAREFA') return TipoNotificacao.TAREFA;

  return TipoNotificacao.SISTEMA;
}

export async function criarNotificacao(req: AuthRequest, res: Response) {
  try {
    const { tipo, mensagem, emailDestino } = req.body;

    if (!tipo || !mensagem) {
      return res.status(400).json({
        erro: 'Tipo e mensagem são obrigatórios.'
      });
    }

    const tipoNormalizado = normalizarTipo(tipo);

    let usuarioDestinoId: number | null = null;

    if (emailDestino) {
      const usuarioDestino = await prisma.usuario.findUnique({
        where: {
          email: emailDestino
        }
      });

      if (usuarioDestino) {
        usuarioDestinoId = usuarioDestino.id;
      }
    }

    let enviadaEmail = false;

    if (emailDestino) {
      try {
        await sendEmail({
          to: emailDestino,
          subject: `Trigger Contábil - ${tipoNormalizado}`,
          text: mensagem,
          html: `
            <h2>${tipoNormalizado}</h2>
            <p>${mensagem}</p>
          `
        });

        enviadaEmail = true;
      } catch (erroEmail) {
        console.error('Erro ao enviar e-mail da notificação:', erroEmail);
        enviadaEmail = false;
      }
    }

    const notificacao = await prisma.notificacao.create({
      data: {
        tipo: tipoNormalizado,
        mensagem,
        emailDestino: emailDestino || null,
        usuarioId: usuarioDestinoId ?? req.usuario?.id ?? null,
        enviadaEmail,
        lida: false
      }
    });

    return res.status(201).json(notificacao);
  } catch (error) {
    console.error('Erro ao criar notificação:', error);

    return res.status(400).json({
      erro: 'Erro ao criar notificação.',
      detalhes: error instanceof Error ? error.message : error
    });
  }
}

export async function listarNotificacoes(req: AuthRequest, res: Response) {
  try {
    const clientesUsuarios = await prisma.usuario.findMany({
      where: {
        tipoAcesso: 'CLIENTE'
      },
      select: {
        id: true
      }
    });

    const idsUsuariosClientes = clientesUsuarios.map((usuario) => usuario.id);

    const notificacoes = await prisma.notificacao.findMany({
      where: {
        OR: [
          {
            usuarioId: null
          },
          {
            usuarioId: {
              notIn: idsUsuariosClientes
            }
          }
        ]
      },
      orderBy: {
        criadoEm: 'desc'
      }
    });

    return res.json(notificacoes);
  } catch (error) {
    return res.status(500).json({
      erro: 'Erro ao listar notificações.',
      detalhes: error instanceof Error ? error.message : error
    });
  }
}

export async function marcarComoLida(req: AuthRequest, res: Response) {
  try {
    const id = Number(req.params.id);

    const notificacao = await prisma.notificacao.update({
      where: {
        id
      },
      data: {
        lida: true
      }
    });

    return res.json(notificacao);
  } catch (error) {
    return res.status(400).json({
      erro: 'Erro ao marcar notificação como lida.',
      detalhes: error instanceof Error ? error.message : error
    });
  }
}

export async function excluirNotificacao(req: AuthRequest, res: Response) {
  try {
    const id = Number(req.params.id);

    await prisma.notificacao.delete({
      where: {
        id
      }
    });

    return res.json({
      mensagem: 'Notificação excluída com sucesso.'
    });
  } catch (error) {
    return res.status(400).json({
      erro: 'Erro ao excluir notificação.',
      detalhes: error instanceof Error ? error.message : error
    });
  }
}