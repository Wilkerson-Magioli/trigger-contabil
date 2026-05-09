import { Request, Response } from 'express';
import { prisma } from '../prisma';

export async function resumoDashboard(req: Request, res: Response) {
  try {
    const clientesCadastrados = await prisma.cliente.count();

    const clientesAtivos = await prisma.cliente.count({
      where: {
        status: 'ATIVO'
      }
    });

    const tarefasAbertas = await prisma.tarefa.count({
      where: {
        status: {
          in: ['A_FAZER', 'EM_ANDAMENTO']
        }
      }
    });

    const tarefasConcluidas = await prisma.tarefa.count({
      where: {
        status: 'CONCLUIDO'
      }
    });

    const clientesRecentes = await prisma.cliente.findMany({
      take: 5,
      orderBy: {
        criadoEm: 'desc'
      }
    });

    return res.json({
      cards: {
        clientesCadastrados,
        clientesAtivos,
        tarefasAbertas,
        tarefasConcluidas
      },
      clientesRecentes
    });
  } catch (error) {
    return res.status(500).json({
      erro: 'Erro ao carregar resumo do dashboard.',
      detalhes: error instanceof Error ? error.message : error
    });
  }
}

export async function graficosDashboard(req: Request, res: Response) {
  try {
    const [
      tarefasPorStatus,
      tarefasPorPrioridade,
      documentosPorStatus,
      financeiroPorStatus,
      clientesPorRegime,
      clientesPorStatus,
      notificacoesPorLeitura,
      notificacoesPorTipo,
      comunicadosPorStatus,
      importacoesPorStatus,
      importacoesPorTipo
    ] = await Promise.all([
      prisma.tarefa.groupBy({
        by: ['status'],
        _count: {
          status: true
        }
      }),

      prisma.tarefa.groupBy({
        by: ['prioridade'],
        _count: {
          prioridade: true
        }
      }),

      prisma.documento.groupBy({
        by: ['status'],
        _count: {
          status: true
        }
      }),

      prisma.financeiro.groupBy({
        by: ['status'],
        _sum: {
          valor: true
        },
        _count: {
          status: true
        }
      }),

      prisma.cliente.groupBy({
        by: ['regimeTributario'],
        _count: {
          regimeTributario: true
        }
      }),

      prisma.cliente.groupBy({
        by: ['status'],
        _count: {
          status: true
        }
      }),

      prisma.notificacao.groupBy({
        by: ['lida'],
        _count: {
          lida: true
        }
      }),

      prisma.notificacao.groupBy({
        by: ['tipo'],
        _count: {
          tipo: true
        }
      }),

      prisma.comunicado.groupBy({
        by: ['status'],
        _count: {
          status: true
        }
      }),

      prisma.importacao.groupBy({
        by: ['status'],
        _count: {
          status: true
        }
      }),

      prisma.importacao.groupBy({
        by: ['tipo'],
        _count: {
          tipo: true
        }
      })
    ]);

    return res.json({
      dashboard: {
        tarefasPorStatus: tarefasPorStatus.map((item) => ({
          nome: item.status,
          total: item._count.status
        })),

        tarefasPorPrioridade: tarefasPorPrioridade.map((item) => ({
          nome: item.prioridade,
          total: item._count.prioridade
        }))
      },

      clientes: {
        clientesPorRegime: clientesPorRegime.map((item) => ({
          nome: item.regimeTributario || 'Não informado',
          total: item._count.regimeTributario
        })),

        clientesPorStatus: clientesPorStatus.map((item) => ({
          nome: item.status,
          total: item._count.status
        }))
      },

      documentos: {
        documentosPorStatus: documentosPorStatus.map((item) => ({
          nome: item.status,
          total: item._count.status
        }))
      },

      financeiro: {
        financeiroPorStatus: financeiroPorStatus.map((item) => ({
          nome: item.status,
          total: item._count.status,
          valor: Number(item._sum.valor || 0)
        }))
      },

      notificacoes: {
        notificacoesPorLeitura: notificacoesPorLeitura.map((item) => ({
          nome: item.lida ? 'Lida' : 'Não lida',
          total: item._count.lida
        })),

        notificacoesPorTipo: notificacoesPorTipo.map((item) => ({
          nome: item.tipo,
          total: item._count.tipo
        }))
      },

      comunicados: {
        comunicadosPorStatus: comunicadosPorStatus.map((item) => ({
          nome: item.status,
          total: item._count.status
        }))
      },

      arquivos: {
        importacoesPorStatus: importacoesPorStatus.map((item) => ({
          nome: item.status,
          total: item._count.status
        })),

        importacoesPorTipo: importacoesPorTipo.map((item) => ({
          nome: item.tipo,
          total: item._count.tipo
        }))
      }
    });
  } catch (error) {
    return res.status(500).json({
      erro: 'Erro ao carregar gráficos do dashboard.',
      detalhes: error instanceof Error ? error.message : error
    });
  }
}