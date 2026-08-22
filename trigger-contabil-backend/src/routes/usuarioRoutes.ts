import { Router } from 'express';
import { authMiddleware } from '../middlewares/authMiddleware';
import { requirePermission } from '../middlewares/accessMiddleware';
import { Permissao } from '../config/permissions';

import {
  atualizarNivelFuncionario,
  criarFuncionario,
  listarFuncionarios
} from '../controllers/usuarioController';

const router = Router();

router.use(authMiddleware);

router.get(
  '/funcionarios',
  requirePermission(Permissao.TAREFAS),
  listarFuncionarios
);

router.post(
  '/funcionarios',
  requirePermission(Permissao.USUARIOS),
  criarFuncionario
);

router.patch(
  '/funcionarios/:id/nivel-acesso',
  requirePermission(Permissao.USUARIOS),
  atualizarNivelFuncionario
);

export default router;
