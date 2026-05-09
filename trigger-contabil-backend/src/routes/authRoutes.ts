import { Router } from 'express';
import { criarConta, login } from '../controllers/authController';

const router = Router();

router.post('/criar-conta', criarConta);
router.post('/login', login);

export default router;