import { Response } from 'express';
import { TipoNotificacao } from '@prisma/client';

import { prisma } from '../prisma';
import { obterOrganizacaoId } from '../context/tenantContext';
import { AuthRequest } from '../middlewares/authMiddleware';
import { criarNotificacaoAutomatica } from '../services/notificacaoAutomaticaService';

function aguardar(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function montarFiltroPublico(publico: string) {
  const publicoNormalizado = String(publico || '').trim().toUpperCase();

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

async function processarEnvioComunicado(
  comunicadoId: number,
  usuarioId: number
) {
  const comunicado = await prisma.comunicado.findUnique({
    where: { id: comunicadoId }
  });

  if (!comunicado) {
    throw new Error('Comunicado não encontrado.');
  }

  const clientes = await prisma.cliente.findMany({
    where: montarFiltroPublico(comunicado.publico)
  });

  const clientesComEmail = clientes.filter(
    (cliente) => cliente.email && cliente.email.trim() !== ''
  );

  let totalEnviado = 0;
  let totalErro = 0;

  console.log(
    `COMUNICADO ${comunicado.id}: ${clientesComEmail.length} cliente(s) com e-mail encontrados.`
  );

  for (const cliente of clientesComEmail) {
    try {
      console.log(`Enviando comunicado para: ${cliente.email}`);

      const notificacao = await criarNotificacaoAutomatica({
        tipo: TipoNotificacao.SISTEMA,
        emailDestino: cliente.email,
        nomeDestino: cliente.nome,
        tituloEmail: `Novo comunicado: ${comunicado.titulo}`,
        mensagem: `Comunicado enviado para ${cliente.nome}: ${comunicado.titulo}.`,
        usuarioId: null
      });

      if (notificacao.enviadaEmail) {
        totalEnviado++;
      } else {
        totalErro++;
      }
    } catch (error) {
      totalErro++;
      console.error(
        `ERRO AO ENVIAR COMUNICADO PARA ${cliente.email}:`,
        error
      );
    }

    await aguardar(10000);
  }

  await prisma.tarefa.create({
    data: {
      organizacaoId: obterOrganizacaoId()!,
      titulo: `Acompanhar comunicado: ${comunicado.titulo}`,
      descricao: `Comunicado enviado para ${clientesComEmail.length} cliente(s). Verificar leitura e retorno, se necessário.`,
      status: 'A_FAZER',
      prioridade: 'MEDIA',
      responsavelId: usuarioId,
      criadoPorId: usuarioId
    }
  });

  const comunicadoAtualizado = await prisma.comunicado.update({
    where: { id: comunicado.id },
    data: {
      status: 'ENVIADO',
      enviadoEm: new Date()
    }
  });

  return {
    comunicado: comunicadoAtualizado,
    totalClientes: clientesComEmail.length,
    totalEnviado,
    totalErro
  };
}

export async function criarComunicado(req: AuthRequest, res: Response) {
  try {
    if (!req.usuario?.id) {
      return res.status(401).json({
        erro: 'Usuário não autenticado. Faça login novamente.'
      });
    }

    const comunicado = await prisma.comunicado.create({
      data: {
        organizacaoId: obterOrganizacaoId()!,
        titulo: req.body.titulo,
        mensagem: req.body.mensagem,
        publico: req.body.publico || 'TODOS_CLIENTES',
        status: 'RASCUNHO',
        criadoPorId: req.usuario.id
      }
    });

    const resultado = await processarEnvioComunicado(
      comunicado.id,
      req.usuario.id
    );

    return res.status(201).json({
      mensagem: 'Comunicado criado e enviado com sucesso.',
      ...resultado
    });
  } catch (error) {
    console.error('ERRO AO CRIAR COMUNICADO:', error);

    return res.status(400).json({
      erro: 'Erro ao criar comunicado.',
      detalhes: error instanceof Error ? error.message : error
    });
  }
}

export async function enviarComunicado(req: AuthRequest, res: Response) {
  try {
    if (!req.usuario?.id) {
      return res.status(401).json({
        erro: 'Usuário não autenticado. Faça login novamente.'
      });
    }

    const id = Number(req.params.id);

    const resultado = await processarEnvioComunicado(id, req.usuario.id);

    return res.json({
      mensagem: 'Comunicado enviado com sucesso.',
      ...resultado
    });
  } catch (error) {
    console.error('ERRO AO ENVIAR COMUNICADO:', error);

    return res.status(400).json({
      erro: 'Erro ao enviar comunicado.',
      detalhes: error instanceof Error ? error.message : error
    });
  }
}

export async function listarComunicados(req: AuthRequest, res: Response) {
  try {
    const comunicados = await prisma.comunicado.findMany({
      include: {
        criadoPor: true
      },
      orderBy: [
        { enviadoEm: 'desc' },
        { criadoEm: 'desc' }
      ]
    });

    return res.json(comunicados);
  } catch (error) {
    return res.status(400).json({
      erro: 'Erro ao listar comunicados.',
      detalhes: error instanceof Error ? error.message : error
    });
  }
}

export async function atualizarComunicado(req: AuthRequest, res: Response) {
  try {
    const id = Number(req.params.id);

    const comunicado = await prisma.comunicado.update({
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
      detalhes: error instanceof Error ? error.message : error
    });
  }
}

export async function excluirComunicado(req: AuthRequest, res: Response) {
  try {
    const id = Number(req.params.id);

    await prisma.comunicado.delete({
      where: { id }
    });

    return res.json({
      mensagem: 'Comunicado excluído com sucesso.'
    });
  } catch (error) {
    return res.status(400).json({
      erro: 'Erro ao excluir comunicado.',
      detalhes: error instanceof Error ? error.message : error
    });
  }
}
