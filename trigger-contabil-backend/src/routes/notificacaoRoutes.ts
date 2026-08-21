import { Router } from 'express';
import { authMiddleware } from '../middlewares/authMiddleware';
import { requirePermission } from '../middlewares/accessMiddleware';
import { Permissao } from '../config/permissions';
import { enviarNotificacao } from '../services/notificacaoService';

import {
  criarNotificacao,
  listarNotificacoes,
  marcarComoLida,
  excluirNotificacao
} from '../controllers/notificacaoController';

const router = Router();

router.use(authMiddleware);
router.use(requirePermission(Permissao.NOTIFICACOES));

router.post('/teste-email', async (req, res) => {
  try {
    await enviarNotificacao({
      email: 'cliente@empresa.com',
      nome: 'Cliente Teste',
      titulo: 'Teste Mailtrap - Trigger Contábil',
      mensagem: 'Este é um teste direto de envio pelo Mailtrap.'
    });

    return res.json({
      mensagem: 'E-mail de teste enviado com sucesso.'
    });
  } catch (error) {
    console.error('ERRO NO TESTE DE EMAIL:', error);

    return res.status(500).json({
      erro: 'Erro ao enviar e-mail de teste.',
      detalhes: error instanceof Error ? error.message : error
    });
  }
});

router.post('/', criarNotificacao);
router.get('/', listarNotificacoes);
router.patch('/:id/lida', marcarComoLida);
router.delete('/:id', excluirNotificacao);

export default router;
