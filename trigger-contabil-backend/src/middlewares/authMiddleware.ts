import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { NivelAcesso, StatusOrganizacao, TipoAcesso } from '@prisma/client';
import { executarNoTenant } from '../context/tenantContext';
import { prismaSemEscopo } from '../prisma';

export type UsuarioAutenticado = {
  id: number;
  email: string;
  tipoAcesso: TipoAcesso;
  nivelAcesso?: NivelAcesso | null;
  senhaPrecisaAlterar?: boolean;
  organizacaoId: number;
  adminPlataforma?: boolean;
};

export interface AuthRequest extends Request {
  usuario?: UsuarioAutenticado;
}

export async function authMiddleware(
  req: AuthRequest,
  res: Response,
  next: NextFunction
) {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    return res.status(401).json({
      erro: 'Token não informado'
    });
  }

  const token = authHeader.split(' ')[1];

  try {
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET as string
    ) as UsuarioAutenticado;

    if (!decoded.organizacaoId) {
      return res.status(401).json({ erro: 'Sessão sem organização. Faça login novamente.' });
    }

    const organizacao = await prismaSemEscopo.organizacao.findUnique({
      where: { id: decoded.organizacaoId },
      select: { ativo: true, status: true, testeAte: true }
    });
    if (organizacao && (!organizacao.ativo || organizacao.status === StatusOrganizacao.SUSPENSA || organizacao.status === StatusOrganizacao.CANCELADA)) {
      return res.status(403).json({ erro: 'Acesso da organização suspenso.' });
    }
    if (organizacao?.status === StatusOrganizacao.TESTE && organizacao.testeAte && organizacao.testeAte < new Date()) {
      return res.status(403).json({ erro: 'O período de teste terminou. Ative um plano para continuar.' });
    }

    req.usuario = decoded;

    if (
      decoded.senhaPrecisaAlterar &&
      req.originalUrl !== '/auth/alterar-senha'
    ) {
      return res.status(403).json({
        erro: 'Troca de senha obrigatória.',
        codigo: 'TROCA_SENHA_OBRIGATORIA'
      });
    }

    executarNoTenant(decoded.organizacaoId, next);
  } catch (error) {
    return res.status(401).json({
      erro: 'Token inválido'
    });
  }
}

export function restaurarTenantContext(
  req: AuthRequest,
  res: Response,
  next: NextFunction
) {
  if (!req.usuario?.organizacaoId) {
    return res.status(401).json({ erro: 'Organização não identificada na sessão.' });
  }

  executarNoTenant(req.usuario.organizacaoId, next);
}
