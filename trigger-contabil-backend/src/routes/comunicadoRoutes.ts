import { Router } from 'express';
import { authMiddleware } from '../middlewares/authMiddleware';
import { requirePermission } from '../middlewares/accessMiddleware';
import { Permissao } from '../config/permissions';

import {
  criarComunicado,
  enviarComunicado,
  listarComunicados,
  atualizarComunicado,
  excluirComunicado
} from '../controllers/comunicadoController';

const router = Router();

router.use(authMiddleware);
router.use(requirePermission(Permissao.COMUNICADOS));

router.get('/', listarComunicados);
router.post('/', criarComunicado);
router.post('/:id/enviar', enviarComunicado);
router.put('/:id', atualizarComunicado);
router.delete('/:id', excluirComunicado);

export default router;
