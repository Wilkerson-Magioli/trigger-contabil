import { Router } from 'express';
import { cadastrarEscritorio, obterMinhaAssinatura } from '../controllers/saasController';
import { authMiddleware } from '../middlewares/authMiddleware';

const router = Router();
router.post('/cadastro', cadastrarEscritorio);
router.get('/minha-assinatura', authMiddleware, obterMinhaAssinatura);
export default router;
