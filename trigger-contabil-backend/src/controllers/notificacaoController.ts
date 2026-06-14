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

    const notificacaoCriada = await prisma.notificacao.create({
      data: {
        tipo: tipoNormalizado,
        mensagem,
        emailDestino: emailDestino || null,
        usuarioId: null,
        enviadaEmail: false,
        lida: false
      }
    });

    let notificacaoFinal = notificacaoCriada;

    if (emailDestino) {
      const resultadoEmail = await sendEmail({
        to: emailDestino,
        subject: `Trigger Contábil - ${tipoNormalizado}`,
        text: mensagem,
        html: `
          <h2>Trigger Contábil - ${tipoNormalizado}</h2>
          <p>${mensagem}</p>
        `
      });

      if (resultadoEmail?.success && !resultadoEmail?.skipped) {
        notificacaoFinal = await prisma.notificacao.update({
          where: {
            id: notificacaoCriada.id
          },
          data: {
            enviadaEmail: true
          }
        });
      }
    }

    return res.status(201).json(notificacaoFinal);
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