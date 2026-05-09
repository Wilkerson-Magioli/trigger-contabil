import { Router } from 'express';
import { TipoAcesso } from '@prisma/client';
import { authMiddleware } from '../middlewares/authMiddleware';
import { allowAccess } from '../middlewares/accessMiddleware';
import {
  criarTarefa,
  listarTarefas,
  listarKanban,
  atualizarTarefa,
  moverTarefa,
  excluirTarefa
} from '../controllers/tarefaController';

const router = Router();

router.use(authMiddleware);
router.use(allowAccess(TipoAcesso.FUNCIONARIO));

router.post('/', criarTarefa);
router.get('/', listarTarefas);
router.get('/kanban', listarKanban);
router.patch('/:id/mover', moverTarefa);
router.put('/:id', atualizarTarefa);
router.delete('/:id', excluirTarefa);

export default router;