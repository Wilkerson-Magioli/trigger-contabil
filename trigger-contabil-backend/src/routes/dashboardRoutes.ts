import { Router } from 'express';
import { TipoAcesso } from '@prisma/client';
import { authMiddleware } from '../middlewares/authMiddleware';
import { allowAccess } from '../middlewares/accessMiddleware';
import {
  resumoDashboard,
  graficosDashboard
} from '../controllers/dashboardController';

const router = Router();

router.use(authMiddleware);

router.get('/resumo', allowAccess(TipoAcesso.FUNCIONARIO), resumoDashboard);
router.get('/graficos', allowAccess(TipoAcesso.FUNCIONARIO), graficosDashboard);

export default router;