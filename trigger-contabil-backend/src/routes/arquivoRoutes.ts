import { Router } from 'express';
import { TipoAcesso } from '@prisma/client';
import { authMiddleware } from '../middlewares/authMiddleware';
import { allowAccess } from '../middlewares/accessMiddleware';
import { upload } from '../middlewares/uploadMiddleware';
import {
  importarArquivo,
  listarImportacoes,
  enviarArquivoParaCliente
} from '../controllers/arquivoController';

const router = Router();

router.use(authMiddleware);
router.use(allowAccess(TipoAcesso.FUNCIONARIO));

router.post('/importar', upload.single('arquivo'), importarArquivo);
router.get('/importacoes', listarImportacoes);
router.post('/enviar-cliente', upload.single('arquivo'), enviarArquivoParaCliente);

export default router;