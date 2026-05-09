import { Response } from 'express';
import { prisma } from '../prisma';
import { AuthRequest } from '../middlewares/authMiddleware';
import { sendEmail } from '../services/emailService';

export async function criarTarefa(req: AuthRequest, res: Response) {
  try {
    const tarefa = await prisma.tarefa.create({
      data: {
        titulo: req.body.titulo,
        descricao: req.body.descricao,
        status: req.body.status || 'A_FAZER',
        prioridade: req.body.prioridade || 'MEDIA',
        dataLimite: req.body.dataLimite
          ? new Date(req.body.dataLimite)
          : undefined,
        clienteId: req.body.clienteId,
        responsavelId: req.body.responsavelId,
        criadoPorId: req.usuario!.id
      },
      include: {
        cliente: true,
        responsavel: true
      }
    });

    if (tarefa.responsavel?.email) {
      await sendEmail({
        to: tarefa.responsavel.email,
        subject: `Nova tarefa atribuída: ${tarefa.titulo}`,
        text: `Você recebeu uma nova tarefa no Trigger Contábil: ${tarefa.titulo}`,
        html: `
          <h2>Nova tarefa atribuída</h2>
          <p><strong>${tarefa.titulo}</strong></p>
          <p>${tarefa.descricao || ''}</p>
        `
      });
    }

    return res.status(201).json(tarefa);
  } catch (error) {
    return res.status(400).json({
      erro: 'Erro ao criar tarefa.',
      detalhes: error
    });
  }
}

export async function listarTarefas(req: AuthRequest, res: Response) {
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
}

export async function listarKanban(req: AuthRequest, res: Response) {
  const tarefas = await prisma.tarefa.findMany({
    include: {
      cliente: true,
      responsavel: true
    },
    orderBy: {
      criadoEm: 'desc'
    }
  });

  return res.json({
    aFazer: tarefas.filter(
      (tarefa) => tarefa.status === 'A_FAZER'
    ),

    emAndamento: tarefas.filter(
      (tarefa) => tarefa.status === 'EM_ANDAMENTO'
    ),

    concluido: tarefas.filter(
      (tarefa) => tarefa.status === 'CONCLUIDO'
    )
  });
}

export async function atualizarTarefa(
  req: AuthRequest,
  res: Response
) {
  try {
    const id = Number(req.params.id);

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
        clienteId: req.body.clienteId,
        responsavelId: req.body.responsavelId
      }
    });

    return res.json(tarefa);
  } catch (error) {
    return res.status(400).json({
      erro: 'Erro ao atualizar tarefa.',
      detalhes: error
    });
  }
}

export async function moverTarefa(
  req: AuthRequest,
  res: Response
) {
  try {
    const id = Number(req.params.id);

    const tarefa = await prisma.tarefa.update({
      where: { id },
      data: {
        status: req.body.status
      }
    });

    return res.json(tarefa);
  } catch (error) {
    return res.status(400).json({
      erro: 'Erro ao mover tarefa.',
      detalhes: error
    });
  }
}

export async function excluirTarefa(
  req: AuthRequest,
  res: Response
) {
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
      detalhes: error
    });
  }
}