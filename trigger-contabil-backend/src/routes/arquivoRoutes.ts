import { Router } from 'express';
import { authMiddleware, restaurarTenantContext } from '../middlewares/authMiddleware';
import { requirePermission } from '../middlewares/accessMiddleware';
import { Permissao } from '../config/permissions';
import { upload } from '../middlewares/uploadMiddleware';

import {
  importarArquivo,
  listarImportacoes,
  enviarArquivoParaCliente,
  excluirImportacao
} from '../controllers/arquivoController';

const router = Router();

router.use(authMiddleware);
router.use(requirePermission(Permissao.ARQUIVOS));

router.get('/', listarImportacoes);

router.post('/', upload.single('arquivo'), restaurarTenantContext, importarArquivo);

router.post(
  '/enviar-cliente',
  upload.single('arquivo'),
  restaurarTenantContext,
  enviarArquivoParaCliente
);

router.delete('/:id', excluirImportacao);

export default router;
