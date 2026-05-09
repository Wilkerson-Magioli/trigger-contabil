import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { TipoAcesso } from '@prisma/client';
import { prisma } from '../prisma';

const criarContaSchema = z.object({
  nome: z.string().min(3),
  dataNascimento: z.string().optional(),
  cfc: z.string().optional(),
  email: z.string().email(),
  senha: z.string().min(6),
  confirmarSenha: z.string().min(6),
  tipoAcesso: z.nativeEnum(TipoAcesso),
  telefone: z.string().optional(),
  cnpj: z.string().optional(),
  cpf: z.string().optional(),
  estado: z.string().optional(),
  nicho: z.string().optional(),
  regimeTributario: z.string().optional()
}).refine((dados) => dados.senha === dados.confirmarSenha, {
  message: 'As senhas não conferem.',
  path: ['confirmarSenha']
});

const loginSchema = z.object({
  email: z.string().email(),
  senha: z.string().min(6),
  tipoAcesso: z.nativeEnum(TipoAcesso)
});

export async function criarConta(req: Request, res: Response) {
  try {
    const dados = criarContaSchema.parse(req.body);

    const usuarioExistente = await prisma.usuario.findUnique({
      where: {
        email: dados.email
      }
    });

    if (usuarioExistente) {
      return res.status(400).json({
        erro: 'E-mail já cadastrado.'
      });
    }

    const senhaHash = await bcrypt.hash(dados.senha, 10);

    const usuario = await prisma.usuario.create({
      data: {
        nome: dados.nome,
        dataNascimento: dados.dataNascimento
          ? new Date(dados.dataNascimento)
          : undefined,
        cfc: dados.cfc,
        email: dados.email,
        senha: senhaHash,
        tipoAcesso: dados.tipoAcesso
      }
    });

    if (dados.tipoAcesso === 'CLIENTE') {
      await prisma.cliente.create({
        data: {
          nome: dados.nome,
          email: dados.email,
          telefone: dados.telefone,
          cnpj: dados.cnpj,
          cpf: dados.cpf,
          estado: dados.estado,
          nicho: dados.nicho,
          regimeTributario: dados.regimeTributario,
          usuarioId: usuario.id
        }
      });
    }

    const { senha, ...usuarioSemSenha } = usuario;

    return res.status(201).json({
      mensagem: 'Conta criada com sucesso.',
      usuario: usuarioSemSenha
    });

  } catch (error) {
    return res.status(400).json({
      erro: 'Erro ao criar conta.',
      detalhes: error
    });
  }
}

export async function login(req: Request, res: Response) {
  try {
    const dados = loginSchema.parse(req.body);

    const usuario = await prisma.usuario.findUnique({
      where: {
        email: dados.email
      }
    });

    if (!usuario) {
      return res.status(401).json({
        erro: 'E-mail ou senha inválidos.'
      });
    }

    if (!usuario.ativo) {
      return res.status(403).json({
        erro: 'Usuário inativo.'
      });
    }

    if (usuario.tipoAcesso !== dados.tipoAcesso) {
      return res.status(401).json({
        erro: 'Tipo de acesso inválido para este usuário.'
      });
    }

    const senhaConfere = await bcrypt.compare(
      dados.senha,
      usuario.senha
    );

    if (!senhaConfere) {
      return res.status(401).json({
        erro: 'E-mail ou senha inválidos.'
      });
    }

    const token = jwt.sign(
      {
        id: usuario.id,
        email: usuario.email,
        tipoAcesso: usuario.tipoAcesso
      },
      process.env.JWT_SECRET as string,
      {
        expiresIn: '1d'
      }
    );

    return res.json({
      mensagem: 'Login realizado com sucesso.',
      token,
      usuario: {
        id: usuario.id,
        nome: usuario.nome,
        email: usuario.email,
        tipoAcesso: usuario.tipoAcesso
      }
    });

  } catch (error) {
    return res.status(400).json({
      erro: 'Erro ao fazer login.',
      detalhes: error
    });
  }
}