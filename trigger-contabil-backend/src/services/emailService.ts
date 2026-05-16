import { mailTransporter } from '../config/mail';

interface SendEmailDTO {
  to: string;
  subject: string;
  text: string;
  html?: string;
}

export async function sendEmail({ to, subject, text, html }: SendEmailDTO) {
  if (process.env.MAIL_DISABLED === 'true') {
    console.log('MAIL_DISABLED=true. E-mail não enviado:', {
      to,
      subject
    });

    return;
  }

  await mailTransporter.sendMail({
    from: process.env.MAIL_FROM,
    to,
    subject,
    text,
    html
  });
}