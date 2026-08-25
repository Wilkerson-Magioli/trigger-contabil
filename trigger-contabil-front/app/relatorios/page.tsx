'use client';

import { useEffect, useState } from 'react';
import { Download, Search } from 'lucide-react';
import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Sidebar } from '../../components/Sidebar';
import { AuthLoading } from '../../components/AuthLoading';
import { useAuth } from '../../hooks/useAuth';
import { apiFetch, baixarArquivoAutenticado } from '../../services/api';
import { nomeCliente } from '../../types/api';
import { ATRASO_BUSCA_MS, TAMANHO_MINIMO_BUSCA_CLIENTE } from '../../config/ui';

type Tipo = 'financeiro' | 'documentos' | 'tarefas' | 'clientes';
type Cliente = { id: number; nome: string; razaoSocial?: string; nomeFantasia?: string };
type Dados = {
  indicadores: {
    financeiro: { total: number; recebido: number; aReceber: number; atrasado: number };
    documentos: { total: number; porStatus: Record<string, number> };
    tarefas: { total: number; porStatus: Record<string, number> };
    clientes: { total: number; ativos: number; inativos: number };
  };
  financeiro: Array<Record<string, any>>;
  documentos: Array<Record<string, any>>;
  tarefas: Array<Record<string, any>>;
  clientes: Array<Record<string, any>>;
};

const abas: Array<{ tipo: Tipo; label: string }> = [
  { tipo: 'financeiro', label: 'Financeiro' },
  { tipo: 'documentos', label: 'Documentos' },
  { tipo: 'tarefas', label: 'Tarefas' },
  { tipo: 'clientes', label: 'Clientes' },
];

function moeda(valor: unknown) {
  return Number(valor || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

function data(valor: unknown) {
  if (!valor) return '-';
  return new Date(String(valor)).toLocaleDateString('pt-BR');
}

function texto(valor: unknown) {
  return String(valor || '-').replaceAll('_', ' ');
}

export default function RelatoriosPage() {
  const { carregandoAuth } = useAuth({ perfilPermitido: 'FUNCIONARIO', permissao: 'RELATORIOS' });
  const [dados, setDados] = useState<Dados | null>(null);
  const [tipo, setTipo] = useState<Tipo>('financeiro');
  const [inicio, setInicio] = useState('');
  const [fim, setFim] = useState('');
  const [clienteId, setClienteId] = useState('');
  const [buscaCliente, setBuscaCliente] = useState('');
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState('');

  function query() {
    const params = new URLSearchParams();
    if (inicio) params.set('inicio', inicio);
    if (fim) params.set('fim', fim);
    if (clienteId) params.set('clienteId', clienteId);
    return params.toString();
  }

  async function carregar() {
    try {
      setCarregando(true);
      setErro('');
      setDados(await apiFetch(`/relatorios?${query()}`));
    } catch (error) {
      setErro(error instanceof Error ? error.message : 'Erro ao carregar relatórios.');
    } finally {
      setCarregando(false);
    }
  }

  useEffect(() => {
    if (!carregandoAuth) carregar();
  }, [carregandoAuth]);

  useEffect(() => {
    const termo = buscaCliente.trim();
    if (clienteId || termo.length < TAMANHO_MINIMO_BUSCA_CLIENTE) {
      setClientes([]);
      return;
    }
    const timer = window.setTimeout(async () => {
      try {
        const resultado = await apiFetch(`/clientes/busca?q=${encodeURIComponent(termo)}&limit=10`);
        setClientes(Array.isArray(resultado) ? resultado : []);
      } catch { setClientes([]); }
    }, ATRASO_BUSCA_MS);
    return () => window.clearTimeout(timer);
  }, [buscaCliente, clienteId]);

  async function exportar() {
    try {
      await baixarArquivoAutenticado(`/relatorios/exportar?tipo=${tipo}&${query()}`, `relatorio-${tipo}.xlsx`);
    } catch (error) {
      setErro(error instanceof Error ? error.message : 'Erro ao exportar relatório.');
    }
  }

  if (carregandoAuth) return <AuthLoading />;

  const i = dados?.indicadores;
  return (
    <div className="min-h-screen bg-[#F5F7FA]">
      <Sidebar />
      <main className="ml-[260px] p-8">
        <header className="mb-8">
          <h1 className="text-3xl font-bold text-[#172E49]">Relatórios</h1>
          <p className="text-gray-600">Indicadores e análises da organização autenticada.</p>
        </header>

        <section className="mb-7 rounded-3xl bg-white p-6 shadow-sm">
          <div className="grid gap-4 lg:grid-cols-4">
            <label className="text-sm font-semibold">Data inicial
              <input type="date" value={inicio} onChange={(e) => setInicio(e.target.value)} className="mt-2 w-full rounded-xl border border-gray-200 p-3" />
            </label>
            <label className="text-sm font-semibold">Data final
              <input type="date" value={fim} onChange={(e) => setFim(e.target.value)} className="mt-2 w-full rounded-xl border border-gray-200 p-3" />
            </label>
            <label className="relative text-sm font-semibold">Cliente (opcional)
              <div className="relative mt-2"><Search className="absolute left-3 top-3.5 text-gray-400" size={18} />
                <input value={buscaCliente} onChange={(e) => { setBuscaCliente(e.target.value); setClienteId(''); }} placeholder="Digite 3 caracteres" className="w-full rounded-xl border border-gray-200 py-3 pl-10 pr-3" />
              </div>
              {clientes.length > 0 && <div className="absolute z-20 mt-1 max-h-52 w-full overflow-auto rounded-xl border bg-white p-2 shadow-lg">
                {clientes.map((cliente) => <button key={cliente.id} type="button" onClick={() => { setClienteId(String(cliente.id)); setBuscaCliente(nomeCliente(cliente)); setClientes([]); }} className="block w-full rounded-lg p-2 text-left hover:bg-gray-100">{nomeCliente(cliente)}</button>)}
              </div>}
            </label>
            <div className="flex items-end gap-2">
              <button onClick={carregar} className="flex-1 rounded-xl bg-[#172E49] px-4 py-3 font-semibold text-white">Aplicar filtros</button>
              <button onClick={() => { setInicio(''); setFim(''); setClienteId(''); setBuscaCliente(''); }} className="rounded-xl border px-4 py-3">Limpar</button>
            </div>
          </div>
          {erro && <p className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">{erro}</p>}
        </section>

        <section className="mb-7 grid gap-5 md:grid-cols-2 xl:grid-cols-4">
          <Card titulo="Movimentação financeira" valor={moeda(i?.financeiro.total)} classe="bg-blue-50 text-blue-700" detalhe={`${moeda(i?.financeiro.recebido)} recebidos`} />
          <Card titulo="Documentos" valor={String(i?.documentos.total || 0)} classe="bg-purple-50 text-purple-700" detalhe={`${i?.documentos.porStatus?.PENDENTE || 0} pendentes`} />
          <Card titulo="Tarefas" valor={String(i?.tarefas.total || 0)} classe="bg-yellow-50 text-yellow-700" detalhe={`${i?.tarefas.porStatus?.CONCLUIDO || 0} concluídas`} />
          <Card titulo="Clientes" valor={String(i?.clientes.total || 0)} classe="bg-green-50 text-green-700" detalhe={`${i?.clientes.ativos || 0} ativos`} />
        </section>

        <section className="rounded-3xl bg-white p-6 shadow-sm">
          <div className="mb-6 flex flex-col items-stretch justify-between gap-3 sm:flex-row sm:flex-wrap sm:items-center">
            <div className="flex flex-wrap gap-2">{abas.map((aba) => <button key={aba.tipo} onClick={() => setTipo(aba.tipo)} className={`rounded-xl px-4 py-2 font-semibold ${tipo === aba.tipo ? 'bg-[#172E49] text-white' : 'bg-gray-100 text-gray-600'}`}>{aba.label}</button>)}</div>
            <button onClick={exportar} className="flex items-center justify-center gap-2 rounded-xl border border-[#172E49] px-4 py-2 font-semibold text-[#172E49]"><Download size={17} /> Exportar Excel</button>
          </div>
          {carregando ? <p className="py-12 text-center text-gray-500">Gerando relatório...</p> : <>
            <Grafico tipo={tipo} dados={dados} />
            <Tabela tipo={tipo} dados={dados} />
          </>}
        </section>
      </main>
    </div>
  );
}

function Grafico({ tipo, dados }: { tipo: Tipo; dados: Dados | null }) {
  const indicador = dados?.indicadores;
  const paleta = ['#2563eb', '#7c3aed', '#ca8a04', '#dc2626', '#16a34a', '#db2777', '#0891b2'];
  const itens = tipo === 'financeiro'
    ? [
        { nome: 'Recebido', valor: indicador?.financeiro.recebido || 0, cor: '#16a34a' },
        { nome: 'A receber', valor: indicador?.financeiro.aReceber || 0, cor: '#ca8a04' },
        { nome: 'Atrasado', valor: indicador?.financeiro.atrasado || 0, cor: '#dc2626' },
      ]
    : tipo === 'documentos'
    ? Object.entries(indicador?.documentos.porStatus || {}).map(([nome, valor], indice) => ({ nome: texto(nome), valor, cor: paleta[indice % paleta.length] }))
    : tipo === 'tarefas'
    ? Object.entries(indicador?.tarefas.porStatus || {}).map(([nome, valor], indice) => ({ nome: texto(nome), valor, cor: paleta[indice % paleta.length] }))
    : [
        { nome: 'Ativos', valor: indicador?.clientes.ativos || 0, cor: '#16a34a' },
        { nome: 'Inativos', valor: indicador?.clientes.inativos || 0, cor: '#64748b' },
      ];
  return <div className="mb-7 rounded-2xl bg-gray-50 p-5">
    <h3 className="mb-4 font-bold text-[#172E49]">Resumo visual</h3>
    <div className="h-72 min-h-72 min-w-0">
      <ResponsiveContainer width="100%" height="100%" minWidth={0}>
        <BarChart data={itens} margin={{ top: 15, right: 20, left: tipo === 'financeiro' ? 30 : 0, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey="nome" /><YAxis />
          <Tooltip formatter={(valor) => tipo === 'financeiro' ? moeda(valor) : Number(valor)} />
          <Bar dataKey="valor" radius={[8, 8, 0, 0]}>{itens.map((item) => <Cell key={item.nome} fill={item.cor} />)}</Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  </div>;
}

function Card({ titulo, valor, detalhe, classe }: { titulo: string; valor: string; detalhe: string; classe: string }) {
  return <div className={`rounded-3xl border p-6 shadow-sm ${classe}`}><p className="text-sm font-semibold">{titulo}</p><p className="mt-3 text-2xl font-bold">{valor}</p><p className="mt-2 text-xs opacity-80">{detalhe}</p></div>;
}

function Tabela({ tipo, dados }: { tipo: Tipo; dados: Dados | null }) {
  const linhas = dados?.[tipo] || [];
  const colunas = tipo === 'financeiro'
    ? [['Cliente', (x: any) => nomeCliente(x.cliente)], ['Descrição', (x: any) => x.descricao], ['Status', (x: any) => texto(x.status)], ['Vencimento', (x: any) => data(x.vencimento)], ['Valor', (x: any) => moeda(x.valor)]]
    : tipo === 'documentos'
    ? [['Cliente', (x: any) => nomeCliente(x.cliente)], ['Documento', (x: any) => x.nome], ['Tipo', (x: any) => texto(x.tipo)], ['Status', (x: any) => texto(x.status)], ['Data de envio', (x: any) => data(x.criadoEm)]]
    : tipo === 'tarefas'
    ? [['Tarefa', (x: any) => x.titulo], ['Cliente', (x: any) => nomeCliente(x.cliente)], ['Responsável', (x: any) => x.responsavel?.nome || '-'], ['Prioridade', (x: any) => texto(x.prioridade)], ['Status', (x: any) => texto(x.status)]]
    : [['Cliente', (x: any) => nomeCliente(x)], ['E-mail', (x: any) => x.email], ['Documento', (x: any) => x.cnpj || x.cpf || '-'], ['Status', (x: any) => texto(x.status)], ['Cadastro', (x: any) => data(x.criadoEm)]];
  return <div className="overflow-x-auto rounded-2xl border"><table className="min-w-full"><thead className="bg-gray-50"><tr>{colunas.map(([nome]) => <th key={String(nome)} className="px-5 py-4 text-left text-sm text-gray-600">{String(nome)}</th>)}</tr></thead><tbody>{linhas.length === 0 ? <tr><td colSpan={colunas.length} className="px-5 py-12 text-center text-gray-500">Nenhum registro encontrado no período.</td></tr> : linhas.map((item: any) => <tr key={item.id} className="border-t text-sm">{colunas.map(([nome, obter]) => <td key={String(nome)} className="px-5 py-4">{(obter as (x: any) => string)(item)}</td>)}</tr>)}</tbody></table></div>;
}
