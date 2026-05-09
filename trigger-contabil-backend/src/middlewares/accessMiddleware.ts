import { Response, NextFunction } from 'express';
import { AuthRequest } from './authMiddleware';

export function allowAccess(...tiposPermitidos: string[]) {
  return (
    req: AuthRequest,
    res: Response,
    next: NextFunction
  ) => {

    if (!req.usuario) {
      return res.status(401).json({
        erro: 'Usuário não autenticado.'
      });
    }

    if (!tiposPermitidos.includes(req.usuario.tipoAcesso)) {
      return res.status(403).json({
        erro: 'Acesso negado.'
      });
    }

    next();
  };
}