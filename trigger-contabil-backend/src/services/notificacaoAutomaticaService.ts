import { TipoNotificacao } from '@prisma/client';

import { prisma } from '../prisma';
import { sendEmail } from './emailService';

type CriarNotificacaoAutomaticaParams = {
  tipo: TipoNotificacao;
  mensagem: string;
  emailDestino?: string | null;
  nomeDestino?: string | null;
  tituloEmail: string;
  usuarioId?: number | null;
};

export async function criarNotificacaoAutomatica({
  tipo,
  mensagem,
  emailDestino,
  tituloEmail,
  usuarioId
}: CriarNotificacaoAutomaticaParams) {
  let usuarioDestinoId = usuarioId || null;

  if (!usuarioDestinoId && emailDestino) {
    const usuarioDestino = await prisma.usuario.findUnique({
      where: {
        email: emailDestino
      }
    });

    if (usuarioDestino) {
      usuarioDestinoId = usuarioDestino.id;
    }
  }

  const notificacao = await prisma.notificacao.create({
    data: {
      tipo,
      mensagem,
      emailDestino: emailDestino || null,
      usuarioId: usuarioDestinoId,
      enviadaEmail: false,
      lida: false
    }
  });

  console.log('NOTIFICAÇÃO CRIADA COM SUCESSO:', notificacao.id);

  const emailAtivado = process.env.EMAIL_ENABLED === 'true';

  if (!emailAtivado) {
    console.log('E-MAIL DESABILITADO. NOTIFICAÇÃO MANTIDA NO SISTEMA.');
    return notificacao;
  }

  if (emailDestino) {
    try {
      const resultado = await sendEmail({
        to: emailDestino,
        subject: tituloEmail,
        text: mensagem,
        html: `
          <h2>${tituloEmail}</h2>
          <p>${mensagem}</p>
        `
      });

      if (resultado?.success && !resultado?.skipped) {
        await prisma.notificacao.update({
          where: {
            id: notificacao.id
          },
          data: {
            enviadaEmail: true
          }
        });
      }
    } catch (error) {
      console.log('E-mail não enviado, mas a notificação foi salva.');
      console.error(error);
    }
  }

  return notificacao;
}

export async function notificarFuncionarios({
  tipo,
  mensagem,
  tituloEmail
}: {
  tipo: TipoNotificacao;
  mensagem: string;
  tituloEmail: string;
}) {
  const funcionarios = await prisma.usuario.findMany({
    where: {
      tipoAcesso: 'FUNCIONARIO',
      ativo: true
    }
  });

  for (const funcionario of funcionarios) {
    await criarNotificacaoAutomatica({
      tipo,
      mensagem,
      emailDestino: funcionario.email,
      nomeDestino: funcionario.nome,
      tituloEmail,
      usuarioId: funcionario.id
    });
  }
}