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

export async function dashboardCliente(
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
          {
            usuarioId: req.usuario!.id
          },
          {
            emailDestino: cliente.email
          }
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
    console.log(error);

    return res.status(500).json({
      erro: 'Erro ao carregar dashboard.'
    });
  }
}

export async function listarDocumentosCliente(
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
    console.log(error);

    return res.status(500).json({
      erro: 'Erro ao listar documentos.'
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

    const documento = await prisma.documento.create({
      data: {
        nome: req.body.nome || arquivo.originalname,
        caminho: arquivo.filename,
        tipo: 'ENVIADO_PELO_CLIENTE',
        status: 'ENVIADO',
        clienteId: cliente.id
      }
    });

    try {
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
          titulo: 'Novo documento enviado',
          mensagem: `${cliente.nome} enviou o documento ${documento.nome}`
        });
      }
    } catch (erroNotificacao) {
      console.log(
        'Documento salvo, mas houve erro ao enviar notificação:',
        erroNotificacao
      );
    }

    return res.status(201).json({
      mensagem: 'Documento enviado com sucesso.',
      documento
    });
  } catch (error) {
    console.log(error);

    return res.status(500).json({
      erro: 'Erro ao enviar documento.',
      detalhes: error instanceof Error ? error.message : error
    });
  }
}

export async function excluirDocumentoCliente(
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
    console.log(error);

    return res.status(500).json({
      erro: 'Erro ao excluir documento.'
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
          {
            usuarioId: req.usuario!.id
          },
          {
            emailDestino: cliente.email
          }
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
    console.log(error);

    return res.status(500).json({
      erro: 'Erro ao listar notificações.'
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
      orderBy: {
        criadoEm: 'desc'
      }
    });

    return res.json({
      cliente,
      comunicados
    });
  } catch (error) {
    console.log(error);

    return res.status(500).json({
      erro: 'Erro ao listar comunicados.',
      detalhes: error instanceof Error ? error.message : error
    });
  }
}

export async function perfilCliente(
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

    return res.json({
      cliente
    });
  } catch (error) {
    console.log(error);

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
    console.log(error);

    return res.status(500).json({
      erro: 'Erro ao atualizar perfil.',
      detalhes: error instanceof Error ? error.message : error
    });
  }
}