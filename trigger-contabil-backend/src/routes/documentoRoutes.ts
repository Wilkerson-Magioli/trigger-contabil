import { Router } from 'express';
import { authMiddleware } from '../middlewares/authMiddleware';
import { requirePermission } from '../middlewares/accessMiddleware';
import { Permissao } from '../config/permissions';
import { upload } from '../middlewares/uploadMiddleware';

import {
  criarDocumento,
  listarDocumentos,
  atualizarDocumento,
  excluirDocumento
} from '../controllers/documentoController';

const router = Router();

router.use(authMiddleware);
router.use(requirePermission(Permissao.DOCUMENTOS));

router.get('/', listarDocumentos);

router.post(
  '/',
  upload.single('arquivo'),
  criarDocumento
);

router.put(
  '/:id',
  upload.single('arquivo'),
  atualizarDocumento
);

router.delete('/:id', excluirDocumento);

export default router;
