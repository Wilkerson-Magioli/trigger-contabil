import nodemailer from 'nodemailer';

type EmailParams = {
  to: string;
  subject: string;
  text?: string;
  html?: string;
};

const EMAIL_ENABLED = process.env.EMAIL_ENABLED === 'true';

export async function sendEmail({ to, subject, text, html }: EmailParams) {
  if (!EMAIL_ENABLED) {
    console.log('E-MAIL DESABILITADO TEMPORARIAMENTE');
    console.log({
      to,
      subject,
    });

    return {
      success: true,
      skipped: true,
    };
  }

  try {
    const transporter = nodemailer.createTransport({
      host: process.env.MAIL_HOST,
      port: Number(process.env.MAIL_PORT),
      auth: {
        user: process.env.MAIL_USER,
        pass: process.env.MAIL_PASS,
      },
    });

    await transporter.sendMail({
      from: process.env.MAIL_FROM,
      to,
      subject,
      text,
      html,
    });

    console.log('E-MAIL ENVIADO COM SUCESSO');

    return {
      success: true,
      skipped: false,
    };
  } catch (error) {
    console.error('ERRO AO ENVIAR E-MAIL, MAS O FLUXO VAI CONTINUAR:', error);

    return {
      success: false,
      skipped: false,
      error,
    };
  }
}