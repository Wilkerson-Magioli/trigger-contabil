import { TipoAcesso } from '@prisma/client';
import { z } from 'zod';

export const criarContaSchema = z
  .object({
    nome: z.string().trim().min(3),
    dataNascimento: z.string().optional(),
    cfc: z.string().optional(),
    email: z.string().trim().email(),
    senha: z.string().min(6),
    confirmarSenha: z.string().min(6).optional(),
    confirmacaoSenha: z.string().min(6).optional(),
    tipoAcesso: z.nativeEnum(TipoAcesso),
    telefone: z.string().optional(),
    cnpj: z.string().optional(),
    estado: z.string().optional(),
    nicho: z.string().optional(),
    regimeTributario: z.string().optional()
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
  senha: z.string().min(6),
  tipoAcesso: z.nativeEnum(TipoAcesso)
});
