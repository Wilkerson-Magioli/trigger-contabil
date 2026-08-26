import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import {
  TipoAcesso,
  StatusCliente,
  NivelAcesso,
  StatusOrganizacao
} from '@prisma/client';

import { prisma, prismaSemEscopo } from '../prisma';
import {
  alterarSenhaSchema,
  criarContaSchema,
  loginSchema
} from '../schemas/authSchemas';
import { AuthRequest } from '../middlewares/authMiddleware';
import {
  criarDataSegura,
  limparCampo,
  limparDocumento
} from '../utils/normalizers';

export async function criarConta(req: Request, res: Response) {
  try {
    const dados = criarContaSchema.parse(req.body);
    const organizacao = await prismaSemEscopo.organizacao.findUnique({
      where: { slug: dados.organizacaoSlug || process.env.INITIAL_ORG_SLUG || 'trigger-contabil' }
    });

    if (!organizacao?.ativo) {
      return res.status(400).json({ erro: 'Organização não encontrada ou inativa.' });
    }

    if (dados.tipoAcesso !== TipoAcesso.CLIENTE) {
      return res.status(403).json({
        erro: 'O cadastro público é permitido somente para clientes.'
      });
    }

    const usuarioExistente = await prismaSemEscopo.usuario.findUnique({
      where: {
        email: dados.email
      }
    });

    if (usuarioExistente) {
      return res.status(400).json({
        erro: 'E-mail já cadastrado.'
      });
    }

    const senhaHash = await bcrypt.hash(dados.senha, 12);
    const cnpjLimpo = limparDocumento(dados.cnpj);

    const usuario = await prismaSemEscopo.$transaction(async (tx) => {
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
              : null,
          senhaPrecisaAlterar: false,
          organizacaoId: organizacao.id
        }
      });

      if (dados.tipoAcesso === TipoAcesso.CLIENTE) {
        const clienteExistente = await tx.cliente.findFirst({
          where: {
            organizacaoId: organizacao.id,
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
              usuarioId: novoUsuario.id,
              organizacaoId: organizacao.id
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

    const usuario = await prismaSemEscopo.usuario.findUnique({
      where: {
        email: dados.email
      },
      include: { organizacao: { select: { id: true, nome: true, slug: true, ativo: true, status: true, tipo: true, plano: true, testeAte: true } } }
    });

    if (!usuario) {
      return res.status(401).json({
        erro: 'E-mail ou senha inválidos.'
      });
    }

    if (!usuario.ativo || !usuario.organizacao?.ativo) {
      return res.status(403).json({
        erro: 'Usuário inativo.'
      });
    }

    if ([StatusOrganizacao.SUSPENSA, StatusOrganizacao.CANCELADA].includes(usuario.organizacao.status as any)) {
      return res.status(403).json({ erro: 'Acesso da organização suspenso. Contate o suporte da Trigger Contábil.' });
    }

    if (usuario.organizacao.status === StatusOrganizacao.TESTE && usuario.organizacao.testeAte && usuario.organizacao.testeAte < new Date()) {
      return res.status(403).json({ erro: 'O período de teste terminou. Ative um plano para continuar.' });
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
        nivelAcesso: usuario.nivelAcesso,
        senhaPrecisaAlterar: usuario.senhaPrecisaAlterar,
        organizacaoId: usuario.organizacaoId
        ,adminPlataforma: usuario.adminPlataforma
      },
      process.env.JWT_SECRET as string,
      {
        expiresIn: usuario.senhaPrecisaAlterar
          ? '15m'
          : (process.env.JWT_EXPIRES_IN || '1d') as jwt.SignOptions['expiresIn']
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
        nivelAcesso: usuario.nivelAcesso,
        senhaPrecisaAlterar: usuario.senhaPrecisaAlterar,
        adminPlataforma: usuario.adminPlataforma,
        organizacao: usuario.organizacao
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

export async function alterarSenha(req: AuthRequest, res: Response) {
  try {
    const dados = alterarSenhaSchema.parse(req.body);
    const senhaHash = await bcrypt.hash(dados.novaSenha, 12);

    await prisma.usuario.update({
      where: { id: req.usuario!.id },
      data: {
        senha: senhaHash,
        senhaPrecisaAlterar: false
      }
    });

    return res.json({
      mensagem: 'Senha atualizada com sucesso. Faça login novamente.'
    });
  } catch (error) {
    return res.status(400).json({
      erro: error instanceof Error ? error.message : 'Erro ao atualizar senha.'
    });
  }
}
