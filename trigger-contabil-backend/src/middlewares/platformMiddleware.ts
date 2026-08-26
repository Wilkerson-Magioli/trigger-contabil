import { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { prismaSemEscopo } from '../prisma';

export interface PlatformRequest extends Request { administradorPlataforma?: { id: number; email: string; escopo: 'PLATAFORMA' } }

export async function platformAuthMiddleware(req: PlatformRequest, res: Response, next: NextFunction) {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ erro: 'Token administrativo não informado.' });
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET as string) as PlatformRequest['administradorPlataforma'];
    if (!decoded || decoded.escopo !== 'PLATAFORMA') return res.status(403).json({ erro: 'Sessão inválida para a administração SaaS.' });
    const administrador = await prismaSemEscopo.administradorPlataforma.findUnique({ where: { id: decoded.id }, select: { ativo: true } });
    if (!administrador?.ativo) return res.status(403).json({ erro: 'Administrador da plataforma inativo.' });
    req.administradorPlataforma = decoded;
    next();
  } catch {
    return res.status(401).json({ erro: 'Token administrativo inválido.' });
  }
}
