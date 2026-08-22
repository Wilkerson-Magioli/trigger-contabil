import { Router } from 'express';
import { alterarSenha, criarConta, login } from '../controllers/authController';
import { authMiddleware } from '../middlewares/authMiddleware';
import { limitarAutenticacao } from '../middlewares/rateLimitMiddleware';
import {
  redefinirSenha,
  solicitarRecuperacaoSenha
} from '../controllers/recuperacaoSenhaController';
import { limitarRecuperacaoSenha } from '../middlewares/rateLimitMiddleware';

const router = Router();

router.post('/criar-conta', criarConta);
router.post('/login', limitarAutenticacao, login);
router.post('/alterar-senha', authMiddleware, alterarSenha);
router.post('/esqueci-senha', limitarRecuperacaoSenha, solicitarRecuperacaoSenha);
router.post('/redefinir-senha', redefinirSenha);

export default router;
