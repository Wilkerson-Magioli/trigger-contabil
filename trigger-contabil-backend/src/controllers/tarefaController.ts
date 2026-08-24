import { Response } from 'express';
import { TipoNotificacao } from '@prisma/client';

import { prisma } from '../prisma';
import { AuthRequest } from '../middlewares/authMiddleware';
import { criarNotificacaoAutomatica } from '../services/notificacaoAutomaticaService';
import { validarClienteDoTenant, validarFuncionarioDoTenant } from '../services/tenantReferenceService';
import { obterOrganizacaoId } from '../context/tenantContext';

export async function criarTarefa(req: AuthRequest, res: Response) {
  try {
    await validarClienteDoTenant(req.body.clienteId ? Number(req.body.clienteId) : undefined);
    await validarFuncionarioDoTenant(req.body.responsavelId ? Number(req.body.responsavelId) : undefined);
    const tarefa = await prisma.tarefa.create({
      data: {
        organizacaoId: obterOrganizacaoId()!,
        titulo: req.body.titulo,
        descricao: req.body.descricao,
        status: req.body.status || 'A_FAZER',
        prioridade: req.body.prioridade || 'MEDIA',
        dataLimite: req.body.dataLimite
          ? new Date(req.body.dataLimite)
          : undefined,
        clienteId: req.body.clienteId
          ? Number(req.body.clienteId)
          : undefined,
        responsavelId: req.body.responsavelId
          ? Number(req.body.responsavelId)
          : undefined,
        criadoPorId: req.usuario!.id
      },
      include: {
        cliente: true,
        responsavel: true,
        criadoPor: true
      }
    });

    if (tarefa.responsavel?.email) {
      await criarNotificacaoAutomatica({
        tipo: TipoNotificacao.TAREFA,
        emailDestino: tarefa.responsavel.email,
        nomeDestino: tarefa.responsavel.nome,
        usuarioId: tarefa.responsavel.id,
        tituloEmail: `Nova tarefa atribuída: ${tarefa.titulo}`,
        mensagem: `Você recebeu uma nova tarefa no Trigger Contábil: ${tarefa.titulo}.`
      });
    }

    return res.status(201).json(tarefa);
  } catch (error) {
    return res.status(400).json({
      erro: 'Erro ao criar tarefa.',
      detalhes: error instanceof Error ? error.message : error
    });
  }
}

export async function listarTarefas(req: AuthRequest, res: Response) {
  try {
    const tarefas = await prisma.tarefa.findMany({
      include: {
        cliente: true,
        responsavel: true,
        criadoPor: true
      },
      orderBy: {
        criadoEm: 'desc'
      }
    });

    return res.json(tarefas);
  } catch (error) {
    return res.status(400).json({
      erro: 'Erro ao listar tarefas.',
      detalhes: error instanceof Error ? error.message : error
    });
  }
}

export async function listarKanban(req: AuthRequest, res: Response) {
  try {
    const tarefas = await prisma.tarefa.findMany({
      include: {
        cliente: true,
        responsavel: true,
        criadoPor: true
      },
      orderBy: {
        criadoEm: 'desc'
      }
    });

    return res.json({
      aFazer: tarefas.filter((tarefa) => tarefa.status === 'A_FAZER'),
      emAndamento: tarefas.filter(
        (tarefa) => tarefa.status === 'EM_ANDAMENTO'
      ),
      concluido: tarefas.filter((tarefa) => tarefa.status === 'CONCLUIDO')
    });
  } catch (error) {
    return res.status(400).json({
      erro: 'Erro ao listar Kanban.',
      detalhes: error instanceof Error ? error.message : error
    });
  }
}

export async function atualizarTarefa(req: AuthRequest, res: Response) {
  try {
    const id = Number(req.params.id);

    await validarClienteDoTenant(req.body.clienteId ? Number(req.body.clienteId) : undefined);
    await validarFuncionarioDoTenant(req.body.responsavelId ? Number(req.body.responsavelId) : undefined);

    const tarefaAntes = await prisma.tarefa.findUnique({
      where: { id },
      include: {
        responsavel: true
      }
    });

    const tarefa = await prisma.tarefa.update({
      where: { id },
      data: {
        titulo: req.body.titulo,
        descricao: req.body.descricao,
        status: req.body.status,
        prioridade: req.body.prioridade,
        dataLimite: req.body.dataLimite
          ? new Date(req.body.dataLimite)
          : undefined,
        clienteId: req.body.clienteId
          ? Number(req.body.clienteId)
          : undefined,
        responsavelId: req.body.responsavelId
          ? Number(req.body.responsavelId)
          : undefined
      },
      include: {
        cliente: true,
        responsavel: true,
        criadoPor: true
      }
    });

    if (
      tarefa.responsavel?.email &&
      tarefaAntes?.responsavelId !== tarefa.responsavelId
    ) {
      await criarNotificacaoAutomatica({
        tipo: TipoNotificacao.TAREFA,
        emailDestino: tarefa.responsavel.email,
        nomeDestino: tarefa.responsavel.nome,
        usuarioId: tarefa.responsavel.id,
        tituloEmail: `Tarefa atribuída a você: ${tarefa.titulo}`,
        mensagem: `A tarefa "${tarefa.titulo}" foi atribuída a você no Trigger Contábil.`
      });
    }

    return res.json(tarefa);
  } catch (error) {
    return res.status(400).json({
      erro: 'Erro ao atualizar tarefa.',
      detalhes: error instanceof Error ? error.message : error
    });
  }
}

export async function moverTarefa(req: AuthRequest, res: Response) {
  try {
    const id = Number(req.params.id);

    const tarefa = await prisma.tarefa.update({
      where: { id },
      data: {
        status: req.body.status
      },
      include: {
        cliente: true,
        responsavel: true,
        criadoPor: true
      }
    });

    if (tarefa.responsavel?.email) {
      await criarNotificacaoAutomatica({
        tipo: TipoNotificacao.TAREFA,
        emailDestino: tarefa.responsavel.email,
        nomeDestino: tarefa.responsavel.nome,
        usuarioId: tarefa.responsavel.id,
        tituloEmail: `Status da tarefa atualizado: ${tarefa.titulo}`,
        mensagem: `A tarefa "${tarefa.titulo}" foi movida para o status ${tarefa.status}.`
      });
    }

    return res.json(tarefa);
  } catch (error) {
    return res.status(400).json({
      erro: 'Erro ao mover tarefa.',
      detalhes: error instanceof Error ? error.message : error
    });
  }
}

export async function excluirTarefa(req: AuthRequest, res: Response) {
  try {
    const id = Number(req.params.id);

    await prisma.tarefa.delete({
      where: { id }
    });

    return res.json({
      mensagem: 'Tarefa excluída com sucesso.'
    });
  } catch (error) {
    return res.status(400).json({
      erro: 'Erro ao excluir tarefa.',
      detalhes: error instanceof Error ? error.message : error
    });
  }
}
