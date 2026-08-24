import { Router } from 'express';
import { TipoAcesso } from '@prisma/client';

import { authMiddleware, restaurarTenantContext } from '../middlewares/authMiddleware';
import { allowAccess } from '../middlewares/accessMiddleware';
import { upload } from '../middlewares/uploadMiddleware';

import {
  dashboardCliente,
  listarDocumentosCliente,
  enviarDocumentoAoEscritorio,
  excluirDocumentoCliente,
  listarNotificacoesCliente,
  listarComunicadosCliente,
  perfilCliente,
  atualizarPerfilCliente
} from '../controllers/portalClienteController';

const router = Router();

router.use(authMiddleware);
router.use(allowAccess(TipoAcesso.CLIENTE));

router.get('/dashboard', dashboardCliente);

router.get('/documentos', listarDocumentosCliente);

router.post(
  '/documentos/enviar',
  upload.single('arquivo'),
  restaurarTenantContext,
  enviarDocumentoAoEscritorio
);

router.delete('/documentos/:id', excluirDocumentoCliente);

router.get('/notificacoes', listarNotificacoesCliente);

router.get('/comunicados', listarComunicadosCliente);

router.get('/perfil', perfilCliente);

router.put('/perfil', atualizarPerfilCliente);

export default router;
