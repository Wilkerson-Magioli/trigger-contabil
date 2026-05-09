import { Router } from 'express';
import { TipoAcesso } from '@prisma/client';
import { authMiddleware } from '../middlewares/authMiddleware';
import { allowAccess } from '../middlewares/accessMiddleware';
import {
  criarFinanceiro,
  listarFinanceiro,
  resumoFinanceiro,
  atualizarFinanceiro,
  excluirFinanceiro
} from '../controllers/financeiroController';

const router = Router();

router.use(authMiddleware);
router.use(allowAccess(TipoAcesso.FUNCIONARIO));

router.post('/', criarFinanceiro);
router.get('/', listarFinanceiro);
router.get('/resumo', resumoFinanceiro);
router.put('/:id', atualizarFinanceiro);
router.delete('/:id', excluirFinanceiro);

export default router;