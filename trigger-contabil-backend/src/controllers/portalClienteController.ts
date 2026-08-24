import { Response } from 'express';
import { TipoAcesso, TipoDocumento, TipoNotificacao } from '@prisma/client';

import { prisma } from '../prisma';
import { AuthRequest } from '../middlewares/authMiddleware';

import { criarNotificacaoAutomatica } from '../services/notificacaoAutomaticaService';
import { salvarArquivo } from '../services/storageService';

async function buscarClienteLogado(usuarioId: number) {
  return prisma.cliente.findUnique({
    where: {
      usuarioId
    }
  });
}

async function buscarFuncionarioResponsavel() {
  return prisma.usuario.findFirst({
    where: {
      tipoAcesso: TipoAcesso.FUNCIONARIO,
      ativo: true
    },
    orderBy: {
      id: 'asc'
    }
  });
}

export async function dashboardCliente(req: AuthRequest, res: Response) {
  try {
    const cliente = await buscarClienteLogado(req.usuario!.id);

    if (!cliente) {
      return res.status(404).json({
        erro: 'Cliente não encontrado.'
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
        criadoEm: 'desc'
      }
    });

    const documentosRecentes = await prisma.documento.findMany({
      where: {
        clienteId: cliente.id
      },
      take: 5,
      orderBy: {
        criadoEm: 'desc'
      }
    });

    const notificacoes = await prisma.notificacao.findMany({
      where: {
        OR: [
          { usuarioId: req.usuario!.id },
          { emailDestino: cliente.email }
        ]
      },
      take: 5,
      orderBy: {
        criadoEm: 'desc'
      }
    });

    return res.json({
      cliente,
      pendencias,
      documentosRecentes,
      notificacoes
    });
  } catch (error) {
    return res.status(500).json({
      erro: 'Erro ao carregar dashboard.',
      detalhes: error instanceof Error ? error.message : error
    });
  }
}

export async function listarDocumentosCliente(req: AuthRequest, res: Response) {
  try {
    const cliente = await buscarClienteLogado(req.usuario!.id);

    if (!cliente) {
      return res.status(404).json({
        erro: 'Cliente não encontrado.'
      });
    }

    const documentos = await prisma.documento.findMany({
      where: {
        clienteId: cliente.id
      },
      orderBy: {
        criadoEm: 'desc'
      }
    });

    return res.json({
      cliente,
      documentos
    });
  } catch (error) {
    return res.status(500).json({
      erro: 'Erro ao listar documentos.',
      detalhes: error instanceof Error ? error.message : error
    });
  }
}

export async function enviarDocumentoAoEscritorio(
  req: AuthRequest,
  res: Response
) {
  try {
    const cliente = await buscarClienteLogado(req.usuario!.id);

    if (!cliente) {
      return res.status(404).json({
        erro: 'Cliente não encontrado.'
      });
    }

    if (!req.file) {
      return res.status(400).json({
        erro: 'Arquivo não enviado.'
      });
    }

    const arquivo = req.file;
    const caminho = await salvarArquivo(arquivo);

    const documento = await prisma.documento.create({
      data: {
        organizacaoId: req.usuario!.organizacaoId,
        nome: req.body.nome || arquivo.originalname || 'Documento sem nome',
        arquivo: caminho,
        tipo: TipoDocumento.ENVIADO_PELO_CLIENTE,
        status: 'ENVIADO',
        clienteId: cliente.id
      }
    });

    await criarNotificacaoAutomatica({
      tipo: TipoNotificacao.DOCUMENTO,
      emailDestino: 'admin@trigger.com',
      tituloEmail: `Novo documento enviado por ${cliente.nome}`,
      mensagem: `${cliente.nome} enviou um novo documento para o escritório: ${documento.nome}.`
    });

    await criarNotificacaoAutomatica({
      tipo: TipoNotificacao.DOCUMENTO,
      emailDestino: cliente.email,
      nomeDestino: cliente.nome,
      usuarioId: req.usuario!.id,
      tituloEmail: `Documento enviado com sucesso: ${documento.nome}`,
      mensagem: `Seu documento "${documento.nome}" foi enviado com sucesso para o escritório e ficará disponível para análise.`
    });

    const funcionarioResponsavel = await buscarFuncionarioResponsavel();

    if (funcionarioResponsavel) {
      const tarefa = await prisma.tarefa.create({
        data: {
          organizacaoId: req.usuario!.organizacaoId,
          titulo: `Analisar documento recebido: ${documento.nome}`,
          descricao: `${cliente.nome} enviou um documento para o escritório. Verificar e dar andamento.`,
          status: 'A_FAZER',
          prioridade: 'MEDIA',
          clienteId: cliente.id,
          responsavelId: funcionarioResponsavel.id,
          criadoPorId: funcionarioResponsavel.id
        },
        include: {
          responsavel: true,
          cliente: true
        }
      });

      if (tarefa.responsavel?.email) {
        await criarNotificacaoAutomatica({
          tipo: TipoNotificacao.TAREFA,
          emailDestino: tarefa.responsavel.email,
          nomeDestino: tarefa.responsavel.nome,
          usuarioId: tarefa.responsavel.id,
          tituloEmail: `Nova tarefa: ${tarefa.titulo}`,
          mensagem: `Uma nova tarefa foi criada no Kanban: ${tarefa.titulo}.`
        });
      }
    }

    return res.status(201).json({
      mensagem: 'Documento enviado com sucesso.',
      documento
    });
  } catch (error) {
    return res.status(500).json({
      erro: 'Erro ao enviar documento.',
      detalhes: error instanceof Error ? error.message : error
    });
  }
}

export async function excluirDocumentoCliente(req: AuthRequest, res: Response) {
  try {
    const cliente = await buscarClienteLogado(req.usuario!.id);

    if (!cliente) {
      return res.status(404).json({
        erro: 'Cliente não encontrado.'
      });
    }

    const documento = await prisma.documento.findFirst({
      where: {
        id: Number(req.params.id),
        clienteId: cliente.id
      }
    });

    if (!documento) {
      return res.status(404).json({
        erro: 'Documento não encontrado.'
      });
    }

    await prisma.documento.delete({
      where: {
        id: documento.id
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
}

export async function listarNotificacoesCliente(
  req: AuthRequest,
  res: Response
) {
  try {
    const cliente = await buscarClienteLogado(req.usuario!.id);

    if (!cliente) {
      return res.status(404).json({
        erro: 'Cliente não encontrado.'
      });
    }

    const notificacoes = await prisma.notificacao.findMany({
      where: {
        OR: [
          { usuarioId: req.usuario!.id },
          { emailDestino: cliente.email }
        ]
      },
      orderBy: {
        criadoEm: 'desc'
      }
    });

    return res.json({
      cliente,
      notificacoes
    });
  } catch (error) {
    return res.status(500).json({
      erro: 'Erro ao listar notificações.',
      detalhes: error instanceof Error ? error.message : error
    });
  }
}

export async function listarComunicadosCliente(
  req: AuthRequest,
  res: Response
) {
  try {
    const cliente = await buscarClienteLogado(req.usuario!.id);

    if (!cliente) {
      return res.status(404).json({
        erro: 'Cliente não encontrado.'
      });
    }

    const comunicados = await prisma.comunicado.findMany({
      where: {
        status: 'ENVIADO'
      },
      orderBy: [
        { enviadoEm: 'desc' },
        { criadoEm: 'desc' }
      ]
    });

    return res.json({
      cliente,
      comunicados
    });
  } catch (error) {
    return res.status(500).json({
      erro: 'Erro ao listar comunicados.',
      detalhes: error instanceof Error ? error.message : error
    });
  }
}

export async function perfilCliente(req: AuthRequest, res: Response) {
  try {
    const cliente = await buscarClienteLogado(req.usuario!.id);

    if (!cliente) {
      return res.status(404).json({
        erro: 'Cliente não encontrado.'
      });
    }

    return res.json({
      cliente
    });
  } catch (error) {
    return res.status(500).json({
      erro: 'Erro ao carregar perfil.',
      detalhes: error instanceof Error ? error.message : error
    });
  }
}

export async function atualizarPerfilCliente(
  req: AuthRequest,
  res: Response
) {
  try {
    const cliente = await buscarClienteLogado(req.usuario!.id);

    if (!cliente) {
      return res.status(404).json({
        erro: 'Cliente não encontrado.'
      });
    }

    const clienteAtualizado = await prisma.cliente.update({
      where: {
        id: cliente.id
      },
      data: {
        telefone: req.body.telefone,
        estado: req.body.estado,
        nicho: req.body.nicho,
        regimeTributario: req.body.regimeTributario
      }
    });

    return res.json({
      mensagem: 'Perfil atualizado com sucesso.',
      cliente: clienteAtualizado
    });
  } catch (error) {
    return res.status(500).json({
      erro: 'Erro ao atualizar perfil.',
      detalhes: error instanceof Error ? error.message : error
    });
  }
}
