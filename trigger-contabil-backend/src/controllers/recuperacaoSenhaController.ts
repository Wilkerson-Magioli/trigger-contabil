import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import { Request, Response } from 'express';

import { prisma } from '../prisma';
import { sendEmail } from '../services/emailService';
import {
  redefinirSenhaSchema,
  solicitarRecuperacaoSchema
} from '../schemas/authSchemas';

const RESPOSTA_NEUTRA =
  'Se o e-mail estiver cadastrado, enviaremos as instruções de recuperação.';

function hashToken(token: string) {
  return crypto.createHash('sha256').update(token).digest('hex');
}

export async function solicitarRecuperacaoSenha(req: Request, res: Response) {
  try {
    const { email } = solicitarRecuperacaoSchema.parse(req.body);
    const usuario = await prisma.usuario.findUnique({ where: { email } });

    if (usuario?.ativo) {
      const token = crypto.randomBytes(32).toString('hex');
      const tokenHash = hashToken(token);
      const agora = new Date();
      const expiraEm = new Date(agora.getTime() + 30 * 60_000);

      await prisma.$transaction(async (tx) => {
        await tx.tokenRecuperacaoSenha.updateMany({
          where: { usuarioId: usuario.id, usadoEm: null },
          data: { usadoEm: agora }
        });
        await tx.tokenRecuperacaoSenha.create({
          data: { tokenHash, expiraEm, usuarioId: usuario.id }
        });
      });

      const frontendUrl = (
        process.env.PASSWORD_RESET_URL || process.env.FRONTEND_URL
      )!.replace(/\/$/, '');
      const link = `${frontendUrl}/redefinir-senha?token=${encodeURIComponent(token)}`;

      await sendEmail({
        to: usuario.email,
        subject: 'Recuperação de senha — Trigger Contábil',
        text: `Use o link para redefinir sua senha. Ele expira em 30 minutos e funciona uma única vez: ${link}`,
        html: `<p>Recebemos uma solicitação para redefinir sua senha.</p><p><a href="${link}">Criar nova senha</a></p><p>Este link expira em 30 minutos e funciona uma única vez. Se você não fez a solicitação, ignore este e-mail.</p>`
      });
    }

    return res.json({ mensagem: RESPOSTA_NEUTRA });
  } catch (error) {
    console.error('ERRO NA SOLICITAÇÃO DE RECUPERAÇÃO:', error);
    return res.json({ mensagem: RESPOSTA_NEUTRA });
  }
}

export async function redefinirSenha(req: Request, res: Response) {
  try {
    const dados = redefinirSenhaSchema.parse(req.body);
    const tokenHash = hashToken(dados.token);
    const agora = new Date();
    const registro = await prisma.tokenRecuperacaoSenha.findUnique({
      where: { tokenHash }
    });

    if (!registro || registro.usadoEm || registro.expiraEm <= agora) {
      return res.status(400).json({
        erro: 'Link inválido ou expirado. Solicite uma nova recuperação.'
      });
    }

    const senhaHash = await bcrypt.hash(dados.novaSenha, 12);

    await prisma.$transaction(async (tx) => {
      const consumido = await tx.tokenRecuperacaoSenha.updateMany({
        where: { id: registro.id, usadoEm: null, expiraEm: { gt: agora } },
        data: { usadoEm: agora }
      });

      if (consumido.count !== 1) throw new Error('TOKEN_JA_UTILIZADO');

      await tx.usuario.update({
        where: { id: registro.usuarioId },
        data: { senha: senhaHash, senhaPrecisaAlterar: false }
      });
    });

    return res.json({ mensagem: 'Senha redefinida com sucesso.' });
  } catch (error) {
    if (error instanceof Error && error.message === 'TOKEN_JA_UTILIZADO') {
      return res.status(400).json({
        erro: 'Link inválido ou expirado. Solicite uma nova recuperação.'
      });
    }

    return res.status(400).json({
      erro: error instanceof Error ? error.message : 'Erro ao redefinir senha.'
    });
  }
}
