import { Router } from 'express';
import { TipoAcesso } from '@prisma/client';
import { authMiddleware } from '../middlewares/authMiddleware';
import { allowAccess } from '../middlewares/accessMiddleware';
import { upload } from '../middlewares/uploadMiddleware';
import {
  dashboardCliente,
  enviarDocumentoAoEscritorio
} from '../controllers/portalClienteController';

const router = Router();

router.use(authMiddleware);
router.use(allowAccess(TipoAcesso.CLIENTE));

router.get('/dashboard', dashboardCliente);
router.post('/documentos/enviar', upload.single('arquivo'), enviarDocumentoAoEscritorio);

export default router;