import { Response } from 'express';
import { NivelAcesso, TipoAcesso } from '@prisma/client';
import { z } from 'zod';
import bcrypt from 'bcryptjs';

import { prisma, prismaSemEscopo } from '../prisma';
import { obterOrganizacaoId } from '../context/tenantContext';
import { AuthRequest } from '../middlewares/authMiddleware';
import { senhaForteSchema } from '../schemas/authSchemas';

const atualizarNivelSchema = z.object({
  nivelAcesso: z.nativeEnum(NivelAcesso)
});

const criarFuncionarioSchema = z.object({
  nome: z.string().trim().min(3),
  email: z.string().trim().email(),
  senha: senhaForteSchema,
  nivelAcesso: z.nativeEnum(NivelAcesso)
});

export async function criarFuncionario(req: AuthRequest, res: Response) {
  try {
    const dados = criarFuncionarioSchema.parse(req.body);
    const organizacaoId = obterOrganizacaoId()!;
    const [organizacao, totalUsuarios] = await Promise.all([
      prismaSemEscopo.organizacao.findUnique({ where: { id: organizacaoId }, select: { limiteUsuarios: true } }),
      prismaSemEscopo.usuario.count({ where: { organizacaoId, tipoAcesso: TipoAcesso.FUNCIONARIO, ativo: true } })
    ]);
    if (organizacao && totalUsuarios >= organizacao.limiteUsuarios) {
      return res.status(403).json({ erro: `Limite de ${organizacao.limiteUsuarios} usuários do plano atingido.` });
    }
    const existente = await prisma.usuario.findUnique({
      where: { email: dados.email }
    });

    if (existente) {
      return res.status(400).json({ erro: 'E-mail já cadastrado.' });
    }

    const funcionario = await prisma.usuario.create({
      data: {
        organizacaoId,
        nome: dados.nome,
        email: dados.email,
        senha: await bcrypt.hash(dados.senha, 12),
        tipoAcesso: TipoAcesso.FUNCIONARIO,
        nivelAcesso: dados.nivelAcesso,
        senhaPrecisaAlterar: false
      },
      select: {
        id: true,
        nome: true,
        email: true,
        nivelAcesso: true
      }
    });

    return res.status(201).json({
      mensagem: 'Funcionário cadastrado com sucesso.',
      funcionario
    });
  } catch (error) {
    return res.status(400).json({
      erro: error instanceof Error ? error.message : 'Erro ao cadastrar funcionário.'
    });
  }
}

export async function listarFuncionarios(
  req: AuthRequest,
  res: Response
) {
  try {
    const funcionarios = await prisma.usuario.findMany({
      where: {
        tipoAcesso: 'FUNCIONARIO',
        ativo: true
      },
      select: {
        id: true,
        nome: true,
        email: true,
        nivelAcesso: true
      },
      orderBy: {
        nome: 'asc'
      }
    });

    return res.json(funcionarios);
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      erro: 'Erro ao listar funcionários.'
    });
  }
}

export async function atualizarNivelFuncionario(
  req: AuthRequest,
  res: Response
) {
  try {
    const id = Number(req.params.id);
    const { nivelAcesso } = atualizarNivelSchema.parse(req.body);

    if (!id || Number.isNaN(id)) {
      return res.status(400).json({ erro: 'ID do funcionário inválido.' });
    }

    if (id === req.usuario?.id) {
      return res.status(400).json({
        erro: 'Você não pode alterar o próprio nível de acesso.'
      });
    }

    const funcionario = await prisma.usuario.findFirst({
      where: {
        id,
        tipoAcesso: TipoAcesso.FUNCIONARIO
      }
    });

    if (!funcionario) {
      return res.status(404).json({ erro: 'Funcionário não encontrado.' });
    }

    const atualizado = await prisma.usuario.update({
      where: { id },
      data: { nivelAcesso },
      select: {
        id: true,
        nome: true,
        email: true,
        nivelAcesso: true
      }
    });

    return res.json({
      mensagem: 'Nível de acesso atualizado com sucesso.',
      funcionario: atualizado
    });
  } catch (error) {
    return res.status(400).json({
      erro: 'Erro ao atualizar nível de acesso.',
      detalhes: error instanceof Error ? error.message : error
    });
  }
}
