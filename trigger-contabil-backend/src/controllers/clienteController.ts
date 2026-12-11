import { Request, Response } from 'express';
import { StatusCliente } from '@prisma/client';
import { prisma, prismaSemEscopo } from '../prisma';
import { obterOrganizacaoId } from '../context/tenantContext';
import { consultarCnpj } from '../services/receitaFederalService';

function limparCnpj(cnpj: string) {
  return cnpj.replace(/[^0-9]/g, '');
}

function normalizarDadosCnpj(dados: any) {
  return {
    cnpj: dados?.cnpj || dados?.CNPJ || '',

    razaoSocial:
      dados?.razaoSocial ||
      dados?.razao_social ||
      dados?.nome ||
      dados?.nome_empresarial ||
      '',

    nome:
      dados?.razaoSocial ||
      dados?.razao_social ||
      dados?.nome ||
      dados?.nome_empresarial ||
      '',

    nomeFantasia:
      dados?.nomeFantasia ||
      dados?.nome_fantasia ||
      dados?.fantasia ||
      '',

    telefone:
      dados?.telefone ||
      dados?.ddd_telefone_1 ||
      dados?.ddd_telefone_2 ||
      '',

    email: dados?.email || '',

    atividadePrincipal:
      dados?.atividadePrincipal ||
      dados?.cnae_fiscal_descricao ||
      dados?.atividade_principal?.[0]?.text ||
      '',

    naturezaJuridica:
      dados?.naturezaJuridica ||
      dados?.natureza_juridica ||
      '',

    porte: dados?.porte || '',

    situacaoCadastral:
      dados?.situacaoCadastral ||
      dados?.descricao_situacao_cadastral ||
      dados?.situacao ||
      '',

    dataSituacao:
      dados?.dataSituacao ||
      dados?.data_situacao_cadastral ||
      '',

    cep: dados?.cep || '',

    logradouro: dados?.logradouro || '',

    numero: dados?.numero || '',

    complemento: dados?.complemento || '',

    bairro: dados?.bairro || '',

    municipio:
      dados?.municipio ||
      dados?.cidade ||
      '',

    estado:
      dados?.estado ||
      dados?.uf ||
      '',

    regime:
      dados?.regime ||
      dados?.regimeTributario ||
      dados?.descricao_identificador_matriz_filial ||
      'Empresa',

    dadosOriginais: dados
  };
}

export async function consultarDadosCnpj(req: Request, res: Response) {
  try {
    const cnpjParam = req.params.cnpj;

    if (!cnpjParam || Array.isArray(cnpjParam)) {
      return res.status(400).json({
        erro: 'CNPJ inválido.'
      });
    }

    const cnpjLimpo = limparCnpj(cnpjParam);

    if (!cnpjLimpo || cnpjLimpo.length !== 14) {
      return res.status(400).json({
        erro: 'CNPJ inválido. Informe um CNPJ com 14 dígitos.'
      });
    }

    const dados = await consultarCnpj(cnpjLimpo);

    const dadosNormalizados = normalizarDadosCnpj(dados);

    return res.json(dadosNormalizados);

  } catch (error) {
    console.error('Erro ao consultar CNPJ:', error);

    return res.status(400).json({
      erro: 'Erro ao consultar CNPJ.',
      detalhes: error instanceof Error ? error.message : error
    });
  }
}

export async function criarCliente(req: Request, res: Response) {
  try {
    const organizacaoId = obterOrganizacaoId()!;
    const [organizacao, totalClientes] = await Promise.all([
      prismaSemEscopo.organizacao.findUnique({ where: { id: organizacaoId }, select: { limiteClientes: true } }),
      prismaSemEscopo.cliente.count({ where: { organizacaoId, status: StatusCliente.ATIVO } })
    ]);
    if (organizacao && totalClientes >= organizacao.limiteClientes) {
      return res.status(403).json({ erro: `Limite de ${organizacao.limiteClientes} clientes do plano atingido.` });
    }
    let dadosCnpj: any = null;

    if (req.body.cnpj) {
      try {
        const cnpjLimpo = limparCnpj(req.body.cnpj);

        const dados = await consultarCnpj(cnpjLimpo);

        dadosCnpj = normalizarDadosCnpj(dados);

      } catch {
        dadosCnpj = null;
      }
    }

    const statusCliente =
      req.body.status === 'INATIVO'
        ? StatusCliente.INATIVO
        : StatusCliente.ATIVO;

    const cliente = await prisma.cliente.create({
      data: {
        organizacaoId,
        nome:
          req.body.nome ||
          req.body.razaoSocial ||
          dadosCnpj?.nome ||
          dadosCnpj?.razaoSocial ||
          dadosCnpj?.nomeFantasia ||
          'Cliente sem nome',

        email:
          req.body.email ||
          dadosCnpj?.email,

        telefone:
          req.body.telefone ||
          dadosCnpj?.telefone,

        cnpj: req.body.cnpj
          ? limparCnpj(req.body.cnpj)
          : dadosCnpj?.cnpj
            ? limparCnpj(dadosCnpj.cnpj)
            : undefined,

        cpf: req.body.cpf,

        razaoSocial:
          req.body.razaoSocial ||
          dadosCnpj?.razaoSocial,

        nomeFantasia:
          req.body.nomeFantasia ||
          dadosCnpj?.nomeFantasia,

        atividadePrincipal:
          req.body.atividadePrincipal ||
          dadosCnpj?.atividadePrincipal,

        naturezaJuridica:
          req.body.naturezaJuridica ||
          dadosCnpj?.naturezaJuridica,

        porte:
          req.body.porte ||
          dadosCnpj?.porte,

        situacaoCadastral:
          req.body.situacaoCadastral ||
          dadosCnpj?.situacaoCadastral,

        dataSituacao: req.body.dataSituacao
          ? new Date(req.body.dataSituacao)
          : dadosCnpj?.dataSituacao
            ? new Date(dadosCnpj.dataSituacao)
            : undefined,

        cep:
          req.body.cep ||
          dadosCnpj?.cep,

        logradouro:
          req.body.logradouro ||
          dadosCnpj?.logradouro,

        numero:
          req.body.numero ||
          dadosCnpj?.numero,

        complemento:
          req.body.complemento ||
          dadosCnpj?.complemento,

        bairro:
          req.body.bairro ||
          dadosCnpj?.bairro,

        municipio:
          req.body.municipio ||
          dadosCnpj?.municipio,

        estado:
          req.body.estado ||
          dadosCnpj?.estado,

        nicho: req.body.nicho,

        regimeTributario:
          req.body.regimeTributario ||
          req.body.regime ||
          dadosCnpj?.regime,

        status: statusCliente
      }
    });

    return res.status(201).json(cliente);

  } catch (error) {
    console.error('Erro ao criar cliente:', error);

    return res.status(400).json({
      erro: 'Erro ao criar cliente.',
      detalhes: error instanceof Error ? error.message : error
    });
  }
}

export async function listarClientes(req: Request, res: Response) {
  try {
    const clientes = await prisma.cliente.findMany({
      orderBy: {
        criadoEm: 'desc'
      }
    });

    return res.json(clientes);

  } catch (error) {
    return res.status(400).json({
      erro: 'Erro ao listar clientes.',
      detalhes: error instanceof Error ? error.message : error
    });
  }
}

export async function pesquisarClientes(req: Request, res: Response) {
  try {
    const termo = String(req.query.q || '').trim();
    const limiteRecebido = Number(req.query.limit || 20);
    const limite = Number.isFinite(limiteRecebido)
      ? Math.min(Math.max(Math.trunc(limiteRecebido), 1), 50)
      : 20;

    if (termo.length < 2) {
      return res.json([]);
    }

    const normalizarBusca = (valor?: string | null) => String(valor || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLocaleLowerCase('pt-BR');

    const termoNormalizado = normalizarBusca(termo);
    const clientesAtivos = await prisma.cliente.findMany({
      where: {
        status: StatusCliente.ATIVO
      },
      select: {
        id: true,
        nome: true,
        razaoSocial: true,
        nomeFantasia: true
      },
      orderBy: { nome: 'asc' }
    });

    const clientes = clientesAtivos
      .filter((cliente) => [cliente.nome, cliente.razaoSocial, cliente.nomeFantasia]
        .some((campo) => normalizarBusca(campo).includes(termoNormalizado)))
      .slice(0, limite);

    return res.json(clientes);
  } catch (error) {
    return res.status(400).json({
      erro: 'Erro ao pesquisar clientes.',
      detalhes: error instanceof Error ? error.message : error
    });
  }
}

export async function buscarClientePorId(req: Request, res: Response) {
  try {
    const id = Number(req.params.id);

    const cliente = await prisma.cliente.findUnique({
      where: { id },
      include: {
        tarefas: true,
        documentos: true,
        financeiros: true
      }
    });

    if (!cliente) {
      return res.status(404).json({
        erro: 'Cliente não encontrado.'
      });
    }

    return res.json(cliente);

  } catch (error) {
    return res.status(400).json({
      erro: 'Erro ao buscar cliente.',
      detalhes: error instanceof Error ? error.message : error
    });
  }
}

export async function atualizarCliente(req: Request, res: Response) {
  try {
    const id = Number(req.params.id);

    const statusCliente =
      req.body.status === 'INATIVO'
        ? StatusCliente.INATIVO
        : req.body.status === 'ATIVO'
          ? StatusCliente.ATIVO
          : undefined;

    const cliente = await prisma.cliente.update({
      where: { id },

      data: {
        nome: req.body.nome,
        email: req.body.email,
        telefone: req.body.telefone,

        cnpj: req.body.cnpj
          ? limparCnpj(req.body.cnpj)
          : undefined,

        cpf: req.body.cpf,

        razaoSocial: req.body.razaoSocial,

        nomeFantasia: req.body.nomeFantasia,

        atividadePrincipal: req.body.atividadePrincipal,

        naturezaJuridica: req.body.naturezaJuridica,

        porte: req.body.porte,

        situacaoCadastral: req.body.situacaoCadastral,

        dataSituacao: req.body.dataSituacao
          ? new Date(req.body.dataSituacao)
          : undefined,

        cep: req.body.cep,

        logradouro: req.body.logradouro,

        numero: req.body.numero,

        complemento: req.body.complemento,

        bairro: req.body.bairro,

        municipio: req.body.municipio,

        estado: req.body.estado,

        nicho: req.body.nicho,

        regimeTributario: req.body.regimeTributario,

        status: statusCliente
      }
    });

    return res.json(cliente);

  } catch (error) {
    return res.status(400).json({
      erro: 'Erro ao atualizar cliente.',
      detalhes: error instanceof Error ? error.message : error
    });
  }
}

export async function excluirCliente(req: Request, res: Response) {
  try {
    const id = Number(req.params.id);

    const cliente = await prisma.cliente.update({
      where: { id },

      data: {
        status: StatusCliente.INATIVO
      }
    });

    return res.json({
      mensagem: 'Cliente inativado com sucesso.',
      cliente
    });

  } catch (error) {
    return res.status(400).json({
      erro: 'Erro ao inativar cliente.',
      detalhes: error instanceof Error ? error.message : error
    });
  }
}
