import { Router } from 'express';
import { alterarSenha, criarConta, login } from '../controllers/authController';
import { authMiddleware } from '../middlewares/authMiddleware';
import { limitarAutenticacao } from '../middlewares/rateLimitMiddleware';

const router = Router();

router.post('/criar-conta', criarConta);
router.post('/login', limitarAutenticacao, login);
router.post('/alterar-senha', authMiddleware, alterarSenha);

export default router;
