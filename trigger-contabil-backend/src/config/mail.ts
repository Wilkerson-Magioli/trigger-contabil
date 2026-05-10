import nodemailer from 'nodemailer';

export const mailTransporter = nodemailer.createTransport({
  host: process.env.MAIL_HOST,
  port: Number(process.env.MAIL_PORT),
  secure: false,
  auth: {
    user: process.env.MAIL_USER,
    pass: process.env.MAIL_PASS
  }
});

mailTransporter.verify((error, success) => {
  if (error) {
    console.error('ERRO NA CONEXÃO COM MAILTRAP:', error);
  } else {
    console.log('MAILTRAP CONECTADO COM SUCESSO');
  }
});