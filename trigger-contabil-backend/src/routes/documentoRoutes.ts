import { Router } from 'express';
import { TipoAcesso } from '@prisma/client';

import { prisma } from '../prisma';
import {
  AuthRequest,
  authMiddleware
} from '../middlewares/authMiddleware';

import { allowAccess } from '../middlewares/accessMiddleware';
import { upload } from '../middlewares/uploadMiddleware';

const router = Router();

router.use(authMiddleware);
router.use(allowAccess(TipoAcesso.FUNCIONARIO));

function criarDataVencimento(vencimento?: string) {
  if (!vencimento) {
    return null;
  }

  return new Date(`${vencimento}T12:00:00`);
}

router.get('/', async (req, res) => {
  try {
    const documentos = await prisma.documento.findMany({
      include: {
        cliente: true
      },
      orderBy: {
        criadoEm: 'desc'
      }
    });

    return res.json(documentos);
  } catch (error) {
    return res.status(500).json({
      erro: 'Erro ao listar documentos.',
      detalhes: error instanceof Error ? error.message : error
    });
  }
});

router.post('/', upload.single('arquivo'), async (req: AuthRequest, res) => {
  try {
    const {
      nome,
      clienteId,
      status,
      vencimento,
      tipo
    } = req.body;

    if (!req.file) {
      return res.status(400).json({
        erro: 'Arquivo obrigatório.'
      });
    }

    if (!nome || !clienteId) {
      return res.status(400).json({
        erro: 'Nome e cliente são obrigatórios.'
      });
    }

    const dataVencimento = criarDataVencimento(vencimento);

    const documento = await prisma.documento.create({
      data: {
        nome,
        caminho: `uploads/${req.file.filename}`,
        tipo: tipo || 'INTERNO',
        status: status || 'PENDENTE',
        vencimento: dataVencimento,
        clienteId: Number(clienteId)
      },
      include: {
        cliente: true
      }
    });

    let tarefa = null;

    try {
      if (req.usuario?.id) {
        tarefa = await prisma.tarefa.create({
          data: {
            titulo: `Conferir documento: ${documento.nome}`,
            descricao: `Documento enviado para análise do cliente ${
              documento.cliente?.nome ||
              documento.cliente?.razaoSocial ||
              'Cliente'
            }.`,
            status: 'A_FAZER',
            prioridade: documento.status === 'ATRASADO' ? 'ALTA' : 'MEDIA',
            dataLimite: dataVencimento,
            clienteId: documento.clienteId,
            criadoPorId: req.usuario.id
          },
          include: {
            cliente: true,
            responsavel: true
          }
        });
      }
    } catch (erroTarefa) {
      console.error('Documento salvo, mas erro ao criar tarefa:', erroTarefa);
    }

    return res.status(201).json({
      mensagem: tarefa
        ? 'Documento enviado e tarefa criada com sucesso.'
        : 'Documento enviado com sucesso.',
      documento,
      tarefa
    });
  } catch (error) {
    return res.status(500).json({
      erro: 'Erro ao enviar documento.',
      detalhes: error instanceof Error ? error.message : error
    });
  }
});

router.put('/:id', upload.single('arquivo'), async (req: AuthRequest, res) => {
  try {
    const { id } = req.params;

    const {
      nome,
      clienteId,
      status,
      vencimento,
      tipo
    } = req.body;

    const documentoAtual = await prisma.documento.findUnique({
      where: {
        id: Number(id)
      },
      include: {
        cliente: true
      }
    });

    if (!documentoAtual) {
      return res.status(404).json({
        erro: 'Documento não encontrado.'
      });
    }

    const dataVencimento = vencimento
      ? criarDataVencimento(vencimento)
      : documentoAtual.vencimento;

    const documento = await prisma.documento.update({
      where: {
        id: Number(id)
      },
      data: {
        nome: nome || documentoAtual.nome,
        clienteId: clienteId ? Number(clienteId) : documentoAtual.clienteId,
        tipo: tipo || documentoAtual.tipo,
        status: status || documentoAtual.status,
        vencimento: dataVencimento,
        caminho: req.file
          ? `uploads/${req.file.filename}`
          : documentoAtual.caminho
      },
      include: {
        cliente: true
      }
    });

    await prisma.tarefa.updateMany({
      where: {
        titulo: `Conferir documento: ${documento.nome}`,
        clienteId: documento.clienteId,
        status: {
          not: 'CONCLUIDO'
        }
      },
      data: {
        dataLimite: dataVencimento
      }
    });

    return res.json({
      mensagem: 'Documento atualizado com sucesso.',
      documento
    });
  } catch (error) {
    return res.status(500).json({
      erro: 'Erro ao atualizar documento.',
      detalhes: error instanceof Error ? error.message : error
    });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    await prisma.documento.delete({
      where: {
        id: Number(id)
      }
    });

    return res.json({
      mensagem: 'Documento excluído com sucesso.'
    });
  } catch (error) {
    return res.status(500).json({
      erro: 'Erro ao excluir documento.',
      detalhes: error instanceof Error ? error.message : error
    });
  }
});

export default router;