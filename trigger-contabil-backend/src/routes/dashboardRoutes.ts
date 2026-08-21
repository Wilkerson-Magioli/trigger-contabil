import { Router } from 'express';
import { authMiddleware } from '../middlewares/authMiddleware';
import { requirePermission } from '../middlewares/accessMiddleware';
import { Permissao } from '../config/permissions';
import {
  resumoDashboard,
  graficosDashboard
} from '../controllers/dashboardController';

const router = Router();

router.use(authMiddleware);

router.get('/resumo', requirePermission(Permissao.DASHBOARD), resumoDashboard);
router.get('/graficos', requirePermission(Permissao.DASHBOARD), graficosDashboard);

export default router;
