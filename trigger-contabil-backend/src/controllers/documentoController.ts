import { Request, Response } from 'express';
import { prisma } from '../prisma';
import { enviarNotificacao } from '../services/notificacaoService';

function tipoDocumentoNormalizado(tipo?: string | null) {
  return String(tipo || '').trim().toUpperCase();
}

export async function criarDocumento(req: Request, res: Response) {
  try {
    const file = req.file;

    const documento = await prisma.documento.create({
      data: {
        nome: req.body.nome || file?.originalname,
        descricao: req.body.descricao,
        caminho: file?.path,
        tipo: req.body.tipo || 'INTERNO',
        status: req.body.status || 'PENDENTE',
        vencimento: req.body.vencimento ? new Date(req.body.vencimento) : undefined,
        clienteId: req.body.clienteId ? Number(req.body.clienteId) : undefined
      },
      include: {
        cliente: true
      }
    });

    console.log('DOCUMENTO CRIADO:', documento.nome);
    console.log('TIPO DO DOCUMENTO:', documento.tipo);
    console.log('TIPO NORMALIZADO:', tipoDocumentoNormalizado(documento.tipo));
    console.log('CLIENTE ID:', documento.clienteId);
    console.log('EMAIL DO CLIENTE:', documento.cliente?.email);

    if (
      tipoDocumentoNormalizado(documento.tipo) === 'ENVIADO_PARA_CLIENTE' &&
      documento.cliente?.email
    ) {
      console.log('ENTROU NO ENVIO DE EMAIL PARA CLIENTE');

      await enviarNotificacao({
        email: documento.cliente.email,
        nome: documento.cliente.nome,
        titulo: `Novo documento disponível: ${documento.nome}`,
        mensagem: `Um novo documento foi enviado para você no Trigger Contábil: ${documento.nome}.`
      });

      console.log('EMAIL DE DOCUMENTO ENVIADO COM SUCESSO');
    } else {
      console.log('EMAIL NÃO ENVIADO. CONDIÇÃO NÃO ATENDIDA.');
    }

    return res.status(201).json(documento);
  } catch (error) {
    console.error('ERRO AO CRIAR DOCUMENTO:', error);

    return res.status(400).json({
      erro: 'Erro ao criar documento.',
      detalhes: error instanceof Error ? error.message : error
    });
  }
}

export async function listarDocumentos(req: Request, res: Response) {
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
    console.error('ERRO AO LISTAR DOCUMENTOS:', error);

    return res.status(400).json({
      erro: 'Erro ao listar documentos.',
      detalhes: error instanceof Error ? error.message : error
    });
  }
}

export async function atualizarDocumento(req: Request, res: Response) {
  try {
    const id = Number(req.params.id);

    const documento = await prisma.documento.update({
      where: { id },
      data: {
        nome: req.body.nome,
        descricao: req.body.descricao,
        tipo: req.body.tipo,
        status: req.body.status,
        vencimento: req.body.vencimento ? new Date(req.body.vencimento) : undefined,
        clienteId: req.body.clienteId ? Number(req.body.clienteId) : undefined
      },
      include: {
        cliente: true
      }
    });

    console.log('DOCUMENTO ATUALIZADO:', documento.nome);
    console.log('TIPO DO DOCUMENTO:', documento.tipo);
    console.log('TIPO NORMALIZADO:', tipoDocumentoNormalizado(documento.tipo));
    console.log('CLIENTE ID:', documento.clienteId);
    console.log('EMAIL DO CLIENTE:', documento.cliente?.email);

    if (
      tipoDocumentoNormalizado(documento.tipo) === 'ENVIADO_PARA_CLIENTE' &&
      documento.cliente?.email
    ) {
      console.log('ENTROU NO ENVIO DE EMAIL DE ATUALIZAÇÃO');

      await enviarNotificacao({
        email: documento.cliente.email,
        nome: documento.cliente.nome,
        titulo: `Documento atualizado: ${documento.nome}`,
        mensagem: `Um documento disponível para você foi atualizado no Trigger Contábil: ${documento.nome}.`
      });

      console.log('EMAIL DE ATUALIZAÇÃO ENVIADO COM SUCESSO');
    } else {
      console.log('EMAIL NÃO ENVIADO. CONDIÇÃO NÃO ATENDIDA.');
    }

    return res.json(documento);
  } catch (error) {
    console.error('ERRO AO ATUALIZAR DOCUMENTO:', error);

    return res.status(400).json({
      erro: 'Erro ao atualizar documento.',
      detalhes: error instanceof Error ? error.message : error
    });
  }
}

export async function excluirDocumento(req: Request, res: Response) {
  try {
    const id = Number(req.params.id);

    await prisma.documento.delete({
      where: { id }
    });

    return res.json({
      mensagem: 'Documento excluído com sucesso.'
    });
  } catch (error) {
    console.error('ERRO AO EXCLUIR DOCUMENTO:', error);

    return res.status(400).json({
      erro: 'Erro ao excluir documento.',
      detalhes: error instanceof Error ? error.message : error
    });
  }
}