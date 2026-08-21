import { Router } from 'express';
import { authMiddleware } from '../middlewares/authMiddleware';
import { requirePermission } from '../middlewares/accessMiddleware';
import { Permissao } from '../config/permissions';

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
  requirePermission(Permissao.CLIENTES)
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
