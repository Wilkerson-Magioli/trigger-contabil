import { Router } from 'express';
import { TipoAcesso } from '@prisma/client';
import { authMiddleware } from '../middlewares/authMiddleware';
import { allowAccess } from '../middlewares/accessMiddleware';
import {
  criarNotificacao,
  listarNotificacoes,
  marcarComoLida
} from '../controllers/notificacaoController';

const router = Router();

router.use(authMiddleware);
router.use(allowAccess(TipoAcesso.FUNCIONARIO));

router.post('/', criarNotificacao);
router.get('/', listarNotificacoes);
router.patch('/:id/lida', marcarComoLida);

export default router;