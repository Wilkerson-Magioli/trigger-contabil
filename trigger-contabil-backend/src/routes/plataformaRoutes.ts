import { Router } from 'express';
import { atualizarOrganizacao, listarOrganizacoes, resumoPlataforma } from '../controllers/saasController';
import { platformAuthMiddleware } from '../middlewares/platformMiddleware';
import { configurarPrimeiroAdministrador, loginPlataforma, statusConfiguracao } from '../controllers/platformAuthController';
import { limitarAutenticacao } from '../middlewares/rateLimitMiddleware';

const router = Router();
router.get('/configuracao/status', statusConfiguracao);
router.post('/configuracao', configurarPrimeiroAdministrador);
router.post('/login', limitarAutenticacao, loginPlataforma);
router.use(platformAuthMiddleware);
router.get('/resumo', resumoPlataforma);
router.get('/organizacoes', listarOrganizacoes);
router.patch('/organizacoes/:id', atualizarOrganizacao);
export default router;
