import { Router } from 'express';

import {
  importarArquivo,
  listarImportacoes,
  enviarArquivoParaCliente,
  excluirImportacao
} from '../controllers/arquivoController';

import { upload } from '../middlewares/uploadMiddleware';

const router = Router();

router.get('/', listarImportacoes);

router.post('/', upload.single('arquivo'), importarArquivo);

router.post(
  '/enviar-cliente',
  upload.single('arquivo'),
  enviarArquivoParaCliente
);

router.delete('/:id', excluirImportacao);

export default router;