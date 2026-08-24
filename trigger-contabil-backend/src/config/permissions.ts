import { NivelAcesso } from '@prisma/client';

export enum Permissao {
  DASHBOARD = 'DASHBOARD',
  CLIENTES = 'CLIENTES',
  TAREFAS = 'TAREFAS',
  DOCUMENTOS = 'DOCUMENTOS',
  FINANCEIRO = 'FINANCEIRO',
  NOTIFICACOES = 'NOTIFICACOES',
  COMUNICADOS = 'COMUNICADOS',
  ARQUIVOS = 'ARQUIVOS',
  RELATORIOS = 'RELATORIOS',
  USUARIOS = 'USUARIOS'
}

const permissoesPorNivel: Record<NivelAcesso, ReadonlySet<Permissao>> = {
  [NivelAcesso.ADMINISTRADOR]: new Set(Object.values(Permissao)),
  [NivelAcesso.CONTADOR]: new Set([
    Permissao.DASHBOARD,
    Permissao.CLIENTES,
    Permissao.TAREFAS,
    Permissao.DOCUMENTOS,
    Permissao.FINANCEIRO,
    Permissao.NOTIFICACOES,
    Permissao.COMUNICADOS,
    Permissao.ARQUIVOS,
    Permissao.RELATORIOS
  ]),
  [NivelAcesso.ASSISTENTE]: new Set([
    Permissao.DASHBOARD,
    Permissao.CLIENTES,
    Permissao.TAREFAS,
    Permissao.DOCUMENTOS,
    Permissao.NOTIFICACOES,
    Permissao.ARQUIVOS
  ])
};

export function nivelPossuiPermissao(
  nivel: NivelAcesso,
  permissao: Permissao
) {
  return permissoesPorNivel[nivel].has(permissao);
}
