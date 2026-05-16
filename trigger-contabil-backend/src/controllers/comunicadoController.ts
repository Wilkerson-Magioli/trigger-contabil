import { Response } from 'express';
import { TipoNotificacao } from '@prisma/client';

import { prisma } from '../prisma';
import { AuthRequest } from '../middlewares/authMiddleware';
import { criarNotificacaoAutomatica } from '../services/notificacaoAutomaticaService';

export async function criarComunicado(
  req: AuthRequest,
  res: Response
) {
  try {
    const comunicado = await prisma.comunicado.create({
      data: {
        titulo: req.body.titulo,
        mensagem: req.body.mensagem,
        publico: req.body.publico || 'TODOS_CLIENTES',
        status: req.body.status || 'RASCUNHO',
        criadoPorId: req.usuario!.id
      }
    });

    return res.status(201).json(comunicado);
  } catch (error) {
    console.error('ERRO AO CRIAR COMUNICADO:', error);

    return res.status(400).json({
      erro: 'Erro ao criar comunicado.',
      detalhes:
        error instanceof Error
          ? error.message
          : error
    });
  }
}

function montarFiltroPublico(publico: string) {
  const publicoNormalizado = String(
    publico || ''
  )
    .trim()
    .toUpperCase();

  const filtroBase: any = {
    status: 'ATIVO'
  };

  if (publicoNormalizado === 'PESSOA_FISICA') {
    return {
      ...filtroBase,
      cpf: {
        not: null
      }
    };
  }

  if (
    publicoNormalizado === 'EMPRESAS' ||
    publicoNormalizado === 'PESSOA_JURIDICA'
  ) {
    return {
      ...filtroBase,
      cnpj: {
        not: null
      }
    };
  }

  return filtroBase;
}

export async function enviarComunicado(
  req: AuthRequest,
  res: Response
) {
  try {
    const id = Number(req.params.id);

    const comunicado =
      await prisma.comunicado.findUnique({
        where: { id }
      });

    if (!comunicado) {
      return res.status(404).json({
        erro: 'Comunicado não encontrado.'
      });
    }

    const clientes =
      await prisma.cliente.findMany({
        where: montarFiltroPublico(
          comunicado.publico
        )
      });

    console.log(
      'CLIENTES ENCONTRADOS:',
      clientes.length
    );

    let totalEnviado = 0;
    let totalErro = 0;

    for (const cliente of clientes) {
      try {
        console.log(
          'CRIANDO NOTIFICAÇÃO PARA:',
          cliente.email
        );

        await criarNotificacaoAutomatica({
          tipo: TipoNotificacao.SISTEMA,
          emailDestino: cliente.email,
          nomeDestino: cliente.nome,
          tituloEmail: `Novo comunicado: ${comunicado.titulo}`,
          mensagem: `Você recebeu um novo comunicado no Trigger Contábil: ${comunicado.titulo}`
        });

        totalEnviado++;

        console.log(
          'NOTIFICAÇÃO CRIADA COM SUCESSO'
        );
      } catch (error) {
        totalErro++;

        console.error(
          'ERRO AO PROCESSAR CLIENTE:',
          cliente.email,
          error
        );
      }
    }

    const comunicadoAtualizado =
      await prisma.comunicado.update({
        where: { id },
        data: {
          status: 'ENVIADO',
          enviadoEm: new Date()
        }
      });

    return res.json({
      mensagem: `Comunicado enviado com sucesso.`,
      totalEnviado,
      totalErro,
      comunicado: comunicadoAtualizado
    });
  } catch (error) {
    console.error(
      'ERRO AO ENVIAR COMUNICADO:',
      error
    );

    return res.status(400).json({
      erro: 'Erro ao enviar comunicado.',
      detalhes:
        error instanceof Error
          ? error.message
          : error
    });
  }
}

export async function listarComunicados(
  req: AuthRequest,
  res: Response
) {
  try {
    const comunicados =
      await prisma.comunicado.findMany({
        include: {
          criadoPor: true
        },
        orderBy: {
          criadoEm: 'desc'
        }
      });

    return res.json(comunicados);
  } catch (error) {
    return res.status(400).json({
      erro: 'Erro ao listar comunicados.',
      detalhes:
        error instanceof Error
          ? error.message
          : error
    });
  }
}

export async function atualizarComunicado(
  req: AuthRequest,
  res: Response
) {
  try {
    const id = Number(req.params.id);

    const comunicado =
      await prisma.comunicado.update({
        where: { id },
        data: {
          titulo: req.body.titulo,
          mensagem: req.body.mensagem,
          publico: req.body.publico,
          status: req.body.status
        }
      });

    return res.json(comunicado);
  } catch (error) {
    return res.status(400).json({
      erro: 'Erro ao atualizar comunicado.',
      detalhes:
        error instanceof Error
          ? error.message
          : error
    });
  }
}

export async function excluirComunicado(
  req: AuthRequest,
  res: Response
) {
  try {
    const id = Number(req.params.id);

    await prisma.comunicado.delete({
      where: { id }
    });

    return res.json({
      mensagem:
        'Comunicado excluído com sucesso.'
    });
  } catch (error) {
    return res.status(400).json({
      erro: 'Erro ao excluir comunicado.',
      detalhes:
        error instanceof Error
          ? error.message
          : error
    });
  }
}