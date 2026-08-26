import { Router } from 'express';
import { authMiddleware } from '../middlewares/authMiddleware';
import { obterOrganizacaoAtual } from '../controllers/organizacaoController';

const router = Router();
router.use(authMiddleware);
router.get('/atual', obterOrganizacaoAtual);
export default router;
