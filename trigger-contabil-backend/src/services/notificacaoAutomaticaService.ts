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
    sendEmail({
      to: emailDestino,
      subject: tituloEmail,
      text: mensagem,
      html: `
        <div style="font-family: Arial, sans-serif; background-color: #F5F7FA; padding: 40px;">
          <div style="max-width: 600px; margin: auto; background: white; border-radius: 10px; overflow: hidden;">
            <div style="background-color: #172E49; color: white; padding: 20px; text-align: center;">
              <h1>Trigger Contábil</h1>
            </div>

            <div style="padding: 30px;">
              <h2>${tituloEmail}</h2>
              <p style="font-size: 16px; color: #333; line-height: 1.6;">
                ${mensagem}
              </p>
            </div>
          </div>
        </div>
      `
    })
      .then(async (resultado) => {
        if (resultado?.success && !resultado?.skipped) {
          await prisma.notificacao.update({
            where: {
              id: notificacao.id
            },
            data: {
              enviadaEmail: true
            }
          });

          console.log('NOTIFICAÇÃO MARCADA COMO E-MAIL ENVIADO:', notificacao.id);
        }
      })
      .catch((error) => {
        console.error('E-mail não enviado, mas a notificação foi salva:', error);
      });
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

  await Promise.all(
    funcionarios.map((funcionario) =>
      criarNotificacaoAutomatica({
        tipo,
        mensagem,
        emailDestino: funcionario.email,
        nomeDestino: funcionario.nome,
        tituloEmail,
        usuarioId: funcionario.id
      })
    )
  );
}