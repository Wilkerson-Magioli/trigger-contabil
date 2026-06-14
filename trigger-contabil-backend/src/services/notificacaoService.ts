import { sendEmail } from './emailService';

interface NotificacaoDTO {
  email: string;
  nome: string;
  titulo: string;
  mensagem: string;
}

export async function enviarNotificacao({
  email,
  nome,
  titulo,
  mensagem
}: NotificacaoDTO) {
  return sendEmail({
    to: email,
    subject: titulo,
    text: mensagem,
    html: `
      <div style="
        font-family: Arial, sans-serif;
        background-color: #F5F7FA;
        padding: 40px;
      ">
        <div style="
          max-width: 600px;
          margin: auto;
          background: white;
          border-radius: 10px;
          overflow: hidden;
          box-shadow: 0 2px 8px rgba(0,0,0,0.1);
        ">
          
          <div style="
            background-color: #172E49;
            color: white;
            padding: 20px;
            text-align: center;
          ">
            <h1>Trigger Contábil</h1>
          </div>

          <div style="padding: 30px;">
            <h2>Olá, ${nome}</h2>

            <p style="
              font-size: 16px;
              color: #333;
              line-height: 1.6;
            ">
              ${mensagem}
            </p>

            <div style="
              margin-top: 30px;
              padding: 15px;
              background-color: #F5F7FA;
              border-left: 4px solid #172E49;
            ">
              Sistema Trigger Contábil
            </div>
          </div>

        </div>
      </div>
    `
  });
}