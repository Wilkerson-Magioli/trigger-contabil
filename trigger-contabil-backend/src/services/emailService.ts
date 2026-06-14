import { Resend } from 'resend';

type EmailParams = {
  to: string;
  subject: string;
  text?: string;
  html?: string;
};

function emailAtivado() {
  return process.env.EMAIL_ENABLED === 'true';
}

function getResendClient() {
  const apiKey = process.env.RESEND_API_KEY;

  if (!apiKey) {
    return null;
  }

  return new Resend(apiKey);
}

export async function sendEmail({ to, subject, text, html }: EmailParams) {
  if (!emailAtivado()) {
    console.log('E-MAIL DESABILITADO TEMPORARIAMENTE');
    console.log({ to, subject });

    return {
      success: true,
      skipped: true
    };
  }

  const resend = getResendClient();

  if (!resend) {
    console.error('RESEND_API_KEY não configurada. E-mail não enviado.');

    return {
      success: false,
      skipped: false,
      error: 'RESEND_API_KEY não configurada.'
    };
  }

  try {
    const from =
      process.env.EMAIL_FROM || 'Trigger Contábil <onboarding@resend.dev>';

    const { data, error } = await resend.emails.send({
      from,
      to,
      subject,
      text: text || '',
      html: html || `<p>${text || ''}</p>`
    });

    if (error) {
      console.error('ERRO AO ENVIAR E-MAIL COM RESEND:', error);

      return {
        success: false,
        skipped: false,
        error
      };
    }

    console.log('E-MAIL ENVIADO COM SUCESSO PELO RESEND');

    return {
      success: true,
      skipped: false,
      data
    };
  } catch (error) {
    console.error('ERRO AO ENVIAR E-MAIL, MAS O FLUXO VAI CONTINUAR:', error);

    return {
      success: false,
      skipped: false,
      error
    };
  }
}