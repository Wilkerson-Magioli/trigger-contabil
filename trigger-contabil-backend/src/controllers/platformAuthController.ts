import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { prismaSemEscopo } from '../prisma';
import { senhaForteSchema } from '../schemas/authSchemas';

const configurarSchema = z.object({
  nome: z.string().trim().min(3).max(120),
  email: z.string().trim().email(),
  senha: senhaForteSchema,
  confirmarSenha: z.string().min(1)
}).refine((dados) => dados.senha === dados.confirmarSenha, {
  message: 'As senhas não conferem.', path: ['confirmarSenha']
});

const loginSchema = z.object({
  email: z.string().trim().email(),
  senha: z.string().min(1)
});

export async function statusConfiguracao(_req: Request, res: Response) {
  const total = await prismaSemEscopo.administradorPlataforma.count();
  return res.json({ configurado: total > 0 });
}

export async function configurarPrimeiroAdministrador(req: Request, res: Response) {
  try {
    const dados = configurarSchema.parse(req.body);
    const total = await prismaSemEscopo.administradorPlataforma.count();
    if (total > 0) return res.status(403).json({ erro: 'A administração SaaS já foi configurada.' });
    const administrador = await prismaSemEscopo.administradorPlataforma.create({
      data: { nome: dados.nome, email: dados.email.toLowerCase(), senha: await bcrypt.hash(dados.senha, 12) },
      select: { id: true, nome: true, email: true }
    });
    await prismaSemEscopo.auditoriaSaas.create({
      data: { acao: 'CONFIGURACAO_ADMIN_PLATAFORMA', entidade: 'AdministradorPlataforma', entidadeId: String(administrador.id) }
    });
    return res.status(201).json({ mensagem: 'Administrador Trigger SaaS criado com sucesso.' });
  } catch (error) {
    return res.status(400).json({ erro: error instanceof Error ? error.message : 'Erro ao configurar administrador.' });
  }
}

export async function loginPlataforma(req: Request, res: Response) {
  try {
    const dados = loginSchema.parse(req.body);
    const administrador = await prismaSemEscopo.administradorPlataforma.findUnique({ where: { email: dados.email.toLowerCase() } });
    if (!administrador || !administrador.ativo || !(await bcrypt.compare(dados.senha, administrador.senha))) {
      return res.status(401).json({ erro: 'E-mail ou senha inválidos.' });
    }
    const token = jwt.sign({ id: administrador.id, email: administrador.email, escopo: 'PLATAFORMA' }, process.env.JWT_SECRET as string, { expiresIn: process.env.JWT_EXPIRES_IN || '1d' } as jwt.SignOptions);
    return res.json({ token, administrador: { id: administrador.id, nome: administrador.nome, email: administrador.email } });
  } catch {
    return res.status(400).json({ erro: 'Erro ao fazer login administrativo.' });
  }
}
