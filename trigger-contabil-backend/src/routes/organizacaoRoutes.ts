import { Router } from 'express';
import { authMiddleware } from '../middlewares/authMiddleware';
import { requirePermission } from '../middlewares/accessMiddleware';
import { Permissao } from '../config/permissions';
import { obterOrganizacaoAtual, provisionarOrganizacao } from '../controllers/organizacaoController';

const router = Router();
router.use(authMiddleware);
router.get('/atual', obterOrganizacaoAtual);
router.post('/', requirePermission(Permissao.USUARIOS), provisionarOrganizacao);
export default router;
