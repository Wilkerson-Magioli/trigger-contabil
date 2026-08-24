import { Request, Response } from 'express';
import { prisma } from '../prisma';
import { enviarNotificacao } from '../services/notificacaoService';
import { validarClienteDoTenant } from '../services/tenantReferenceService';
import { obterOrganizacaoId } from '../context/tenantContext';

function criarData(data?: string) {
  if (!data) return undefined;
  return new Date(`${data}T12:00:00`);
}

function normalizarValor(valor: any) {
  if (!valor) return 0;

  const valorTratado = String(valor)
    .replace(/\./g, '')
    .replace(',', '.');

  return Number(valorTratado);
}

function formatarValor(valor: number) {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  }).format(valor);
}

export async function criarFinanceiro(req: Request, res: Response) {
  try {
    await validarClienteDoTenant(Number(req.body.clienteId));
    const financeiro = await prisma.financeiro.create({
      data: {
        organizacaoId: obterOrganizacaoId()!,
        descricao: req.body.descricao,
        documento: req.body.documento,
        valor: normalizarValor(req.body.valor),
        vencimento: criarData(req.body.vencimento)!,
        pagamento: req.body.pagamento ? criarData(req.body.pagamento) : undefined,
        status: req.body.status || 'A_RECEBER',
        clienteId: Number(req.body.clienteId)
      },
      include: {
        cliente: true
      }
    });

    if (financeiro.cliente?.email) {
      await enviarNotificacao({
        email: financeiro.cliente.email,
        nome: financeiro.cliente.nome,
        titulo: `Novo lançamento financeiro: ${financeiro.descricao}`,
        mensagem: `Um novo lançamento financeiro foi registrado para você no Trigger Contábil. Valor: ${formatarValor(Number(financeiro.valor))}. Status: ${financeiro.status}.`
      });
    }

    return res.status(201).json(financeiro);
  } catch (error) {
    return res.status(400).json({
      erro: 'Erro ao criar registro financeiro.',
      detalhes: error instanceof Error ? error.message : error
    });
  }
}

export async function listarFinanceiro(req: Request, res: Response) {
  try {
    const registros = await prisma.financeiro.findMany({
      include: {
        cliente: true
      },
      orderBy: [
        { criadoEm: 'desc' },
        { id: 'desc' }
      ]
    });

    return res.json(registros);
  } catch (error) {
    return res.status(500).json({
      erro: 'Erro ao listar registros financeiros.',
      detalhes: error instanceof Error ? error.message : error
    });
  }
}

export async function resumoFinanceiro(req: Request, res: Response) {
  try {
    const recebido = await prisma.financeiro.aggregate({
      _sum: {
        valor: true
      },
      where: {
        status: 'RECEBIDO'
      }
    });

    const aReceber = await prisma.financeiro.aggregate({
      _sum: {
        valor: true
      },
      where: {
        status: 'A_RECEBER'
      }
    });

    const atrasado = await prisma.financeiro.aggregate({
      _sum: {
        valor: true
      },
      where: {
        status: 'ATRASADO'
      }
    });

    const recebidoValor = Number(recebido._sum.valor || 0);
    const aReceberValor = Number(aReceber._sum.valor || 0);
    const atrasadoValor = Number(atrasado._sum.valor || 0);

    return res.json({
      recebido: recebidoValor,
      aReceber: aReceberValor,
      atrasado: atrasadoValor,
      total: recebidoValor + aReceberValor + atrasadoValor,
      grafico: [
        {
          nome: 'Recebido',
          valor: recebidoValor
        },
        {
          nome: 'A receber',
          valor: aReceberValor
        },
        {
          nome: 'Atrasado',
          valor: atrasadoValor
        },
        {
          nome: 'Total',
          valor: recebidoValor + aReceberValor + atrasadoValor
        }
      ]
    });
  } catch (error) {
    return res.status(500).json({
      erro: 'Erro ao carregar resumo financeiro.',
      detalhes: error instanceof Error ? error.message : error
    });
  }
}

export async function atualizarFinanceiro(req: Request, res: Response) {
  try {
    const id = Number(req.params.id);
    await validarClienteDoTenant(req.body.clienteId ? Number(req.body.clienteId) : undefined);

    const financeiro = await prisma.financeiro.update({
      where: {
        id
      },
      data: {
        descricao: req.body.descricao,
        documento: req.body.documento,
        valor: req.body.valor ? normalizarValor(req.body.valor) : undefined,
        vencimento: req.body.vencimento ? criarData(req.body.vencimento) : undefined,
        pagamento: req.body.pagamento ? criarData(req.body.pagamento) : undefined,
        status: req.body.status,
        clienteId: req.body.clienteId ? Number(req.body.clienteId) : undefined
      },
      include: {
        cliente: true
      }
    });

    if (financeiro.cliente?.email) {
      await enviarNotificacao({
        email: financeiro.cliente.email,
        nome: financeiro.cliente.nome,
        titulo: `Lançamento financeiro atualizado: ${financeiro.descricao}`,
        mensagem: `Um lançamento financeiro foi atualizado no Trigger Contábil. Valor: ${formatarValor(Number(financeiro.valor))}. Status atual: ${financeiro.status}.`
      });
    }

    return res.json(financeiro);
  } catch (error) {
    return res.status(400).json({
      erro: 'Erro ao atualizar registro financeiro.',
      detalhes: error instanceof Error ? error.message : error
    });
  }
}

export async function excluirFinanceiro(req: Request, res: Response) {
  try {
    const id = Number(req.params.id);

    await prisma.financeiro.delete({
      where: {
        id
      }
    });

    return res.json({
      mensagem: 'Registro financeiro excluído com sucesso.'
    });
  } catch (error) {
    return res.status(400).json({
      erro: 'Erro ao excluir registro financeiro.',
      detalhes: error instanceof Error ? error.message : error
    });
  }
}
