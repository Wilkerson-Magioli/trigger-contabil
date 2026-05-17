import { Request, Response } from 'express';

import { prisma } from '../prisma';

export async function listarFuncionarios(
  req: Request,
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
        email: true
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