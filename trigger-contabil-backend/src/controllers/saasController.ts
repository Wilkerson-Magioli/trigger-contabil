import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import { NivelAcesso, PlanoSaas, StatusAssinatura, StatusOrganizacao, TipoAcesso, TipoOrganizacao } from '@prisma/client';
import { z } from 'zod';
import { prismaSemEscopo } from '../prisma';
import { senhaForteSchema } from '../schemas/authSchemas';
import { DIAS_TESTE_GRATUITO, PLANOS_SAAS } from '../config/saas';
import { AuthRequest } from '../middlewares/authMiddleware';
import { PlatformRequest } from '../middlewares/platformMiddleware';

const cadastroSchema = z.object({
  escritorioNome: z.string().trim().min(3).max(120),
  documento: z.string().trim().min(11).max(18).optional(),
  administradorNome: z.string().trim().min(3).max(120),
  administradorEmail: z.string().trim().email(),
  administradorSenha: senhaForteSchema,
  plano: z.enum([PlanoSaas.ESSENCIAL, PlanoSaas.PROFISSIONAL])
});

const atualizarOrganizacaoSchema = z.object({
  status: z.nativeEnum(StatusOrganizacao).optional(),
  plano: z.enum([PlanoSaas.ESSENCIAL, PlanoSaas.PROFISSIONAL]).optional()
}).refine((dados) => dados.status || dados.plano, 'Informe status ou plano.');

function slugBase(nome: string) {
  return nome.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
    .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60) || 'escritorio';
}

async function gerarSlug(nome: string) {
  const base = slugBase(nome);
  let slug = base;
  let contador = 2;
  while (await prismaSemEscopo.organizacao.findUnique({ where: { slug }, select: { id: true } })) {
    slug = `${base}-${contador++}`;
  }
  return slug;
}

export async function cadastrarEscritorio(req: Request, res: Response) {
  try {
    const dados = cadastroSchema.parse(req.body);
    const email = dados.administradorEmail.toLowerCase();
    if (await prismaSemEscopo.usuario.findUnique({ where: { email }, select: { id: true } })) {
      return res.status(409).json({ erro: 'E-mail já cadastrado.' });
    }
    const plano = PLANOS_SAAS[dados.plano];
    const inicioTeste = new Date();
    const fimTeste = new Date(inicioTeste);
    fimTeste.setDate(fimTeste.getDate() + DIAS_TESTE_GRATUITO);
    const slug = await gerarSlug(dados.escritorioNome);
    // O hash é uma operação de CPU e não deve consumir o tempo limitado da
    // transação interativa com o banco remoto.
    const senhaHash = await bcrypt.hash(dados.administradorSenha, 12);

    const organizacao = await prismaSemEscopo.$transaction(async (tx) => {
      const criada = await tx.organizacao.create({
        data: {
          nome: dados.escritorioNome, slug, documento: dados.documento?.replace(/\D/g, ''),
          emailCobranca: email, tipo: TipoOrganizacao.CLIENTE, status: StatusOrganizacao.TESTE,
          plano: dados.plano, testeAte: fimTeste,
          limiteUsuarios: plano.limiteUsuarios, limiteClientes: plano.limiteClientes,
          assinatura: { create: { plano: dados.plano, status: StatusAssinatura.TESTE, inicioTeste, fimTeste, valorMensal: plano.valor } }
        }
      });
      const usuario = await tx.usuario.create({
        data: { organizacaoId: criada.id, nome: dados.administradorNome, email,
          senha: senhaHash, tipoAcesso: TipoAcesso.FUNCIONARIO,
          nivelAcesso: NivelAcesso.ADMINISTRADOR }
      });
      await tx.auditoriaSaas.create({ data: { organizacaoId: criada.id, usuarioId: usuario.id,
        acao: 'CADASTRO_COMERCIAL', entidade: 'Organizacao', entidadeId: String(criada.id), detalhes: { plano: dados.plano } } });
      return criada;
    }, { maxWait: 5000, timeout: 15000 });
    return res.status(201).json({ mensagem: 'Escritório criado. Seu teste gratuito já começou.', organizacao: { nome: organizacao.nome, slug: organizacao.slug, testeAte: organizacao.testeAte } });
  } catch (error) {
    return res.status(400).json({ erro: error instanceof Error ? error.message : 'Erro ao cadastrar escritório.' });
  }
}

export async function obterMinhaAssinatura(req: AuthRequest, res: Response) {
  const organizacao = await prismaSemEscopo.organizacao.findUnique({
    where: { id: req.usuario!.organizacaoId },
    include: { assinatura: true, faturas: { orderBy: { vencimento: 'desc' }, take: 12 } }
  });
  return res.json(organizacao);
}

export async function resumoPlataforma(_req: PlatformRequest, res: Response) {
  const [organizacoes, usuarios, clientes, receita] = await Promise.all([
    prismaSemEscopo.organizacao.groupBy({ by: ['status'], _count: true }),
    prismaSemEscopo.usuario.count({ where: { tipoAcesso: TipoAcesso.FUNCIONARIO } }),
    prismaSemEscopo.cliente.count(),
    prismaSemEscopo.assinaturaSaas.aggregate({ where: { status: StatusAssinatura.ATIVA }, _sum: { valorMensal: true } })
  ]);
  return res.json({ organizacoes, usuarios, clientes, receitaMensal: Number(receita._sum.valorMensal || 0) });
}

export async function listarOrganizacoes(_req: PlatformRequest, res: Response) {
  const organizacoes = await prismaSemEscopo.organizacao.findMany({
    include: { assinatura: true, _count: { select: { usuarios: true, clientes: true } } },
    orderBy: { criadoEm: 'desc' }
  });
  return res.json(organizacoes);
}

export async function atualizarOrganizacao(req: PlatformRequest, res: Response) {
  try {
    const id = Number(req.params.id);
    const dados = atualizarOrganizacaoSchema.parse(req.body);
    const configuracao = dados.plano ? PLANOS_SAAS[dados.plano] : null;
    const organizacao = await prismaSemEscopo.$transaction(async (tx) => {
      const atualizada = await tx.organizacao.update({ where: { id }, data: {
        ...(dados.status ? { status: dados.status, ativo: dados.status !== StatusOrganizacao.SUSPENSA && dados.status !== StatusOrganizacao.CANCELADA } : {}),
        ...(dados.plano && configuracao ? { plano: dados.plano, limiteUsuarios: configuracao.limiteUsuarios, limiteClientes: configuracao.limiteClientes } : {})
      }});
      if (dados.plano && configuracao) await tx.assinaturaSaas.update({ where: { organizacaoId: id }, data: { plano: dados.plano, valorMensal: configuracao.valor } });
      await tx.auditoriaSaas.create({ data: { organizacaoId: id, acao: 'ATUALIZACAO_COMERCIAL', entidade: 'Organizacao', entidadeId: String(id), detalhes: { ...dados, administradorPlataformaId: req.administradorPlataforma!.id } } });
      return atualizada;
    });
    return res.json({ mensagem: 'Organização atualizada.', organizacao });
  } catch (error) {
    return res.status(400).json({ erro: error instanceof Error ? error.message : 'Erro ao atualizar organização.' });
  }
}
