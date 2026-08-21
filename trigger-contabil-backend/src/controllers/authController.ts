import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import {
  TipoAcesso,
  StatusCliente,
  NivelAcesso
} from '@prisma/client';

import { prisma } from '../prisma';
import { criarContaSchema, loginSchema } from '../schemas/authSchemas';
import {
  criarDataSegura,
  limparCampo,
  limparDocumento
} from '../utils/normalizers';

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
    const cnpjLimpo = limparDocumento(dados.cnpj);

    const usuario = await prisma.$transaction(async (tx) => {
      const novoUsuario = await tx.usuario.create({
        data: {
          nome: dados.nome,
          dataNascimento:
            dados.tipoAcesso === TipoAcesso.FUNCIONARIO
              ? criarDataSegura(dados.dataNascimento)
              : undefined,
          cfc:
            dados.tipoAcesso === TipoAcesso.FUNCIONARIO
              ? limparCampo(dados.cfc)
              : undefined,
          email: dados.email,
          senha: senhaHash,
          tipoAcesso: dados.tipoAcesso,
          nivelAcesso:
            dados.tipoAcesso === TipoAcesso.FUNCIONARIO
              ? NivelAcesso.ASSISTENTE
              : null
        }
      });

      if (dados.tipoAcesso === TipoAcesso.CLIENTE) {
        const clienteExistente = await tx.cliente.findFirst({
          where: {
            OR: [
              ...(cnpjLimpo ? [{ cnpj: cnpjLimpo }] : []),
              { email: dados.email }
            ]
          }
        });

        if (clienteExistente) {
          if (clienteExistente.usuarioId) {
            throw new Error('Este cliente já possui conta vinculada.');
          }

          await tx.cliente.update({
            where: {
              id: clienteExistente.id
            },
            data: {
              usuarioId: novoUsuario.id,
              nome: dados.nome || clienteExistente.nome,
              email: dados.email,
              telefone: limparCampo(dados.telefone) || clienteExistente.telefone,
              cnpj: cnpjLimpo || clienteExistente.cnpj,
              estado: limparCampo(dados.estado) || clienteExistente.estado,
              nicho: limparCampo(dados.nicho) || clienteExistente.nicho,
              regimeTributario:
                limparCampo(dados.regimeTributario) ||
                clienteExistente.regimeTributario,
              status: StatusCliente.ATIVO
            }
          });
        } else {
          await tx.cliente.create({
            data: {
              nome: dados.nome,
              email: dados.email,
              telefone: limparCampo(dados.telefone),
              cnpj: cnpjLimpo,
              estado: limparCampo(dados.estado),
              nicho: limparCampo(dados.nicho),
              regimeTributario: limparCampo(dados.regimeTributario),
              status: StatusCliente.ATIVO,
              usuarioId: novoUsuario.id
            }
          });
        }
      }

      return novoUsuario;
    });

    const { senha, ...usuarioSemSenha } = usuario;

    return res.status(201).json({
      mensagem: 'Conta criada com sucesso.',
      usuario: usuarioSemSenha
    });
  } catch (error) {
    console.error('ERRO AO CRIAR CONTA:', error);

    return res.status(400).json({
      erro:
        error instanceof Error
          ? error.message
          : 'Erro ao criar conta.'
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
        tipoAcesso: usuario.tipoAcesso,
        nivelAcesso: usuario.nivelAcesso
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
        tipoAcesso: usuario.tipoAcesso,
        nivelAcesso: usuario.nivelAcesso
      }
    });
  } catch (error) {
    console.error('ERRO AO FAZER LOGIN:', error);

    return res.status(400).json({
      erro: 'Erro ao fazer login.',
      detalhes: error instanceof Error ? error.message : error
    });
  }
}
