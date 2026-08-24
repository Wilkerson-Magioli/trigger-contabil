import { TipoAcesso } from '@prisma/client';
import { z } from 'zod';
import { MENSAGEM_SENHA_FORTE, senhaEhForte } from '../config/security';

export const senhaForteSchema = z
  .string()
  .refine(senhaEhForte, MENSAGEM_SENHA_FORTE);

export const criarContaSchema = z
  .object({
    nome: z.string().trim().min(3),
    dataNascimento: z.string().optional(),
    cfc: z.string().optional(),
    email: z.string().trim().email(),
    senha: senhaForteSchema,
    confirmarSenha: z.string().min(1).optional(),
    confirmacaoSenha: z.string().min(1).optional(),
    tipoAcesso: z.nativeEnum(TipoAcesso),
    telefone: z.string().optional(),
    cnpj: z.string().optional(),
    estado: z.string().optional(),
    nicho: z.string().optional(),
    regimeTributario: z.string().optional(),
    organizacaoSlug: z.string().trim().min(2).max(80).optional()
  })
  .refine(
    (dados) =>
      dados.senha === (dados.confirmarSenha || dados.confirmacaoSenha),
    {
      message: 'As senhas não conferem.',
      path: ['confirmarSenha']
    }
  );

export const loginSchema = z.object({
  email: z.string().trim().email(),
  senha: z.string().min(1),
  tipoAcesso: z.nativeEnum(TipoAcesso)
});

export const alterarSenhaSchema = z
  .object({
    novaSenha: senhaForteSchema,
    confirmarSenha: z.string().min(1)
  })
  .refine((dados) => dados.novaSenha === dados.confirmarSenha, {
    message: 'As senhas não conferem.',
    path: ['confirmarSenha']
  });

export const solicitarRecuperacaoSchema = z.object({
  email: z.string().trim().email()
});

export const redefinirSenhaSchema = z
  .object({
    token: z.string().min(32).max(200),
    novaSenha: senhaForteSchema,
    confirmarSenha: z.string().min(1)
  })
  .refine((dados) => dados.novaSenha === dados.confirmarSenha, {
    message: 'As senhas não conferem.',
    path: ['confirmarSenha']
  });
