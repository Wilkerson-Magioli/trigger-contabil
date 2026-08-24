import { Response } from 'express';
import bcrypt from 'bcryptjs';
import { NivelAcesso, TipoAcesso } from '@prisma/client';
import { z } from 'zod';
import { AuthRequest } from '../middlewares/authMiddleware';
import { prismaSemEscopo } from '../prisma';
import { senhaForteSchema } from '../schemas/authSchemas';

const provisionarSchema = z.object({
  nome: z.string().trim().min(3).max(120),
  slug: z.string().trim().toLowerCase().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).min(3).max(80),
  administradorNome: z.string().trim().min(3).max(120),
  administradorEmail: z.string().trim().email(),
  administradorSenha: senhaForteSchema
});

export async function obterOrganizacaoAtual(req: AuthRequest, res: Response) {
  const organizacao = await prismaSemEscopo.organizacao.findUnique({
    where: { id: req.usuario!.organizacaoId },
    select: { id: true, nome: true, slug: true, ativo: true, criadoEm: true }
  });
  return res.json(organizacao);
}

export async function provisionarOrganizacao(req: AuthRequest, res: Response) {
  try {
    const dados = provisionarSchema.parse(req.body);
    const [slugExistente, emailExistente] = await Promise.all([
      prismaSemEscopo.organizacao.findUnique({ where: { slug: dados.slug } }),
      prismaSemEscopo.usuario.findUnique({ where: { email: dados.administradorEmail } })
    ]);
    if (slugExistente) return res.status(400).json({ erro: 'Identificador da organização já utilizado.' });
    if (emailExistente) return res.status(400).json({ erro: 'E-mail do administrador já cadastrado.' });

    const resultado = await prismaSemEscopo.$transaction(async (tx) => {
      const organizacao = await tx.organizacao.create({
        data: { nome: dados.nome, slug: dados.slug }
      });
      const administrador = await tx.usuario.create({
        data: {
          nome: dados.administradorNome,
          email: dados.administradorEmail,
          senha: await bcrypt.hash(dados.administradorSenha, 12),
          tipoAcesso: TipoAcesso.FUNCIONARIO,
          nivelAcesso: NivelAcesso.ADMINISTRADOR,
          organizacaoId: organizacao.id
        },
        select: { id: true, nome: true, email: true, nivelAcesso: true }
      });
      return { organizacao, administrador };
    });

    return res.status(201).json({
      mensagem: 'Organização criada com seu administrador inicial.',
      ...resultado
    });
  } catch (error) {
    return res.status(400).json({
      erro: error instanceof Error ? error.message : 'Erro ao criar organização.'
    });
  }
}
