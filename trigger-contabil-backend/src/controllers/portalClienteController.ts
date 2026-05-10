import { Response } from 'express';
import { prisma } from '../prisma';
import { AuthRequest } from '../middlewares/authMiddleware';
import { enviarNotificacao } from '../services/notificacaoService';

async function buscarClienteLogado(usuarioId: number) {
  return prisma.cliente.findUnique({
    where: {
      usuarioId
    }
  });
}

export async function dashboardCliente(req: AuthRequest, res: Response) {
  try {
    const cliente = await buscarClienteLogado(req.usuario!.id);

    if (!cliente) {
      return res.status(404).json({
        erro: 'Cliente não encontrado para este usuário.'
      });
    }

    const pendencias = await prisma.documento.findMany({
      where: {
        clienteId: cliente.id,
        status: {
          in: ['PENDENTE', 'ATRASADO']
        }
      },
      orderBy: {
        vencimento: 'asc'
      }
    });

    const documentosRecentes = await prisma.documento.findMany({
      where: {
        clienteId: cliente.id,
        tipo: 'ENVIADO_PARA_CLIENTE'
      },
      take: 5,
      orderBy: {
        criadoEm: 'desc'
      }
    });

    return res.json({
      cliente,
      pendencias,
      documentosRecentes
    });
  } catch (error) {
    return res.status(400).json({
      erro: 'Erro ao carregar dashboard do cliente.',
      detalhes: error
    });
  }
}

export async function enviarDocumentoAoEscritorio(req: AuthRequest, res: Response) {
  try {
    const cliente = await buscarClienteLogado(req.usuario!.id);

    if (!cliente) {
      return res.status(404).json({
        erro: 'Cliente não encontrado para este usuário.'
      });
    }

    const file = req.file;

    if (!file) {
      return res.status(400).json({
        erro: 'Arquivo não enviado.'
      });
    }

    const documento = await prisma.documento.create({
      data: {
        nome: req.body.nome || file.originalname,
        descricao: req.body.descricao,
        caminho: file.path,
        tipo: 'ENVIADO_PELO_CLIENTE',
        status: 'ENVIADO',
        clienteId: cliente.id
      }
    });

    const funcionarios = await prisma.usuario.findMany({
      where: {
        tipoAcesso: 'FUNCIONARIO',
        ativo: true
      }
    });

    for (const funcionario of funcionarios) {
      await enviarNotificacao({
        email: funcionario.email,
        nome: funcionario.nome,
        titulo: `Cliente enviou documento: ${cliente.nome}`,
        mensagem: `O cliente ${cliente.nome} enviou o documento ${documento.nome} pelo Portal do Cliente.`
      });
    }

    return res.status(201).json({
      mensagem: 'Documento enviado ao escritório com sucesso.',
      documento
    });
  } catch (error) {
    return res.status(400).json({
      erro: 'Erro ao enviar documento.',
      detalhes: error
    });
  }
}