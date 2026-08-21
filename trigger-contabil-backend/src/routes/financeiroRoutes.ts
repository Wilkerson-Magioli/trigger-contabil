import { Router } from 'express';
import { authMiddleware } from '../middlewares/authMiddleware';
import { requirePermission } from '../middlewares/accessMiddleware';
import { Permissao } from '../config/permissions';
import {
  criarFinanceiro,
  listarFinanceiro,
  resumoFinanceiro,
  atualizarFinanceiro,
  excluirFinanceiro
} from '../controllers/financeiroController';

const router = Router();

router.use(authMiddleware);
router.use(requirePermission(Permissao.FINANCEIRO));

router.post('/', criarFinanceiro);
router.get('/', listarFinanceiro);
router.get('/resumo', resumoFinanceiro);
router.put('/:id', atualizarFinanceiro);
router.delete('/:id', excluirFinanceiro);

export default router;
