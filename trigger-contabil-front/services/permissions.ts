import { NivelAcesso } from './api';

export type Permissao =
  | 'DASHBOARD'
  | 'CLIENTES'
  | 'TAREFAS'
  | 'DOCUMENTOS'
  | 'FINANCEIRO'
  | 'NOTIFICACOES'
  | 'COMUNICADOS'
  | 'ARQUIVOS'
  | 'RELATORIOS'
  | 'USUARIOS';

const permissoesPorNivel: Record<NivelAcesso, ReadonlySet<Permissao>> = {
  ADMINISTRADOR: new Set([
    'DASHBOARD', 'CLIENTES', 'TAREFAS', 'DOCUMENTOS', 'FINANCEIRO',
    'NOTIFICACOES', 'COMUNICADOS', 'ARQUIVOS', 'RELATORIOS', 'USUARIOS',
  ]),
  CONTADOR: new Set([
    'DASHBOARD', 'CLIENTES', 'TAREFAS', 'DOCUMENTOS', 'FINANCEIRO',
    'NOTIFICACOES', 'COMUNICADOS', 'ARQUIVOS', 'RELATORIOS',
  ]),
  ASSISTENTE: new Set([
    'DASHBOARD', 'CLIENTES', 'TAREFAS', 'DOCUMENTOS',
    'NOTIFICACOES', 'ARQUIVOS',
  ]),
};

export function temPermissao(
  nivel: NivelAcesso | null | undefined,
  permissao: Permissao
) {
  return permissoesPorNivel[nivel || 'ADMINISTRADOR'].has(permissao);
}

export function nomeNivel(nivel?: NivelAcesso | null) {
  if (nivel === 'CONTADOR') return 'Contador';
  if (nivel === 'ASSISTENTE') return 'Assistente';
  return 'Administrador';
}
