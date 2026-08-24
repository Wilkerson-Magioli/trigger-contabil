import { Router } from 'express';
import { authMiddleware } from '../middlewares/authMiddleware';
import { requirePermission } from '../middlewares/accessMiddleware';
import { Permissao } from '../config/permissions';
import { exportarRelatorio, obterRelatorios } from '../controllers/relatorioController';

const router = Router();

router.use(authMiddleware);
router.use(requirePermission(Permissao.RELATORIOS));
router.get('/', obterRelatorios);
router.get('/exportar', exportarRelatorio);

export default router;
