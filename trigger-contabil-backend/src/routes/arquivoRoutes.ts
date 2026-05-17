import { Router } from 'express';
import { TipoAcesso } from '@prisma/client';

import { authMiddleware } from '../middlewares/authMiddleware';
import { allowAccess } from '../middlewares/accessMiddleware';
import { upload } from '../middlewares/uploadMiddleware';

import {
  importarArquivo,
  listarImportacoes,
  enviarArquivoParaCliente,
  excluirImportacao
} from '../controllers/arquivoController';

const router = Router();

router.use(authMiddleware);
router.use(allowAccess(TipoAcesso.FUNCIONARIO));

router.get('/', listarImportacoes);

router.post('/', upload.single('arquivo'), importarArquivo);

router.post(
  '/enviar-cliente',
  upload.single('arquivo'),
  enviarArquivoParaCliente
);

router.delete('/:id', excluirImportacao);

export default router;