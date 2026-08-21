import { Response, NextFunction } from 'express';
import { NivelAcesso, TipoAcesso } from '@prisma/client';
import { AuthRequest } from './authMiddleware';
import { nivelPossuiPermissao, Permissao } from '../config/permissions';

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

export function requirePermission(permissao: Permissao) {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.usuario) {
      return res.status(401).json({ erro: 'Usuário não autenticado.' });
    }

    if (req.usuario.tipoAcesso !== TipoAcesso.FUNCIONARIO) {
      return res.status(403).json({ erro: 'Acesso negado.' });
    }

    // Tokens emitidos antes desta migração mantêm o acesso anterior até expirarem.
    const nivel = req.usuario.nivelAcesso || NivelAcesso.ADMINISTRADOR;

    if (!nivelPossuiPermissao(nivel, permissao)) {
      return res.status(403).json({
        erro: 'Seu nível de acesso não permite esta operação.'
      });
    }

    next();
  };
}
