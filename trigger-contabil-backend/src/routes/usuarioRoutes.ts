import { Router } from 'express';
import { TipoAcesso } from '@prisma/client';

import { authMiddleware } from '../middlewares/authMiddleware';
import { allowAccess } from '../middlewares/accessMiddleware';

import {
  listarFuncionarios
} from '../controllers/usuarioController';

const router = Router();

router.use(authMiddleware);

router.get(
  '/funcionarios',
  allowAccess(TipoAcesso.FUNCIONARIO),
  listarFuncionarios
);

export default router;