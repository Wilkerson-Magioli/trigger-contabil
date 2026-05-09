import { Router } from 'express';
import { TipoAcesso } from '@prisma/client';
import { authMiddleware } from '../middlewares/authMiddleware';
import { allowAccess } from '../middlewares/accessMiddleware';
import {
  criarComunicado,
  enviarComunicado,
  listarComunicados,
  atualizarComunicado
} from '../controllers/comunicadoController';

const router = Router();

router.use(authMiddleware);
router.use(allowAccess(TipoAcesso.FUNCIONARIO));

router.post('/', criarComunicado);
router.get('/', listarComunicados);
router.patch('/:id/enviar', enviarComunicado);
router.put('/:id', atualizarComunicado);

export default router;