import { Router } from 'express';
import { authMiddleware } from '../middlewares/authMiddleware';
import { requirePermission } from '../middlewares/accessMiddleware';
import { Permissao } from '../config/permissions';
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
router.use(requirePermission(Permissao.TAREFAS));

router.post('/', criarTarefa);
router.get('/', listarTarefas);
router.get('/kanban', listarKanban);
router.patch('/:id/mover', moverTarefa);
router.put('/:id', atualizarTarefa);
router.delete('/:id', excluirTarefa);

export default router;
