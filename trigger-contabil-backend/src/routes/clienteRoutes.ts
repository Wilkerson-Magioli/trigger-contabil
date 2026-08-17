import { Router } from 'express';
import { TipoAcesso } from '@prisma/client';

import { authMiddleware } from '../middlewares/authMiddleware';
import { allowAccess } from '../middlewares/accessMiddleware';

import {
  consultarDadosCnpj,
  criarCliente,
  listarClientes,
  pesquisarClientes,
  buscarClientePorId,
  atualizarCliente,
  excluirCliente
} from '../controllers/clienteController';

const router = Router();

// Consulta de CNPJ liberada antes da autenticação
router.get(
  '/cnpj/:cnpj',
  consultarDadosCnpj
);

router.get(
  '/consultar-cnpj/:cnpj',
  consultarDadosCnpj
);

// Daqui para baixo exige login
router.use(authMiddleware);

router.use(
  allowAccess(TipoAcesso.FUNCIONARIO)
);

router.post(
  '/',
  criarCliente
);

router.get(
  '/',
  listarClientes
);

router.get(
  '/busca',
  pesquisarClientes
);

router.get(
  '/:id',
  buscarClientePorId
);

router.put(
  '/:id',
  atualizarCliente
);

router.delete(
  '/:id',
  excluirCliente
);

export default router;
