'use client';

import { useEffect, useMemo, useState } from 'react';
import { Trash2 } from 'lucide-react';

import { Sidebar } from '../../components/Sidebar';

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts';

type Cliente = {
  id: number;
  nome?: string;
  razaoSocial?: string;
  nomeFantasia?: string;
};

type StatusFinanceiro =
  | 'RECEBIDO'
  | 'A_RECEBER'
  | 'ATRASADO';

type Lancamento = {
  id: number;
  descricao: string;
  documento?: string | null;
  valor: number | string;
  status: StatusFinanceiro;
  vencimento: string;
  pagamento?: string | null;
  cliente?: Cliente;
};

type ResumoFinanceiro = {
  recebido: number;
  aReceber: number;
  atrasado: number;
  total: number;
  grafico: {
    nome: string;
    valor: number;
  }[];
};

const API_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  'http://localhost:3000';

function normalizarValor(
  valor: number | string | null | undefined
) {
  if (valor === null || valor === undefined) {
    return 0;
  }

  if (typeof valor === 'number') {
    return valor;
  }

  const valorTexto = String(valor).trim();

  if (!valorTexto) {
    return 0;
  }

  const valorNormalizado = valorTexto
    .replace(/\./g, '')
    .replace(',', '.');

  const numero = Number(valorNormalizado);

  return Number.isNaN(numero) ? 0 : numero;
}

export default function FinanceiroPage() {
  const [clientesEncontrados, setClientesEncontrados] = useState<
    Cliente[]
  >([]);

  const [buscaCliente, setBuscaCliente] = useState('');
  const [buscandoClientes, setBuscandoClientes] = useState(false);
  const [mostrarClientes, setMostrarClientes] = useState(false);

  const [lancamentos, setLancamentos] =
    useState<Lancamento[]>([]);

  const [resumo, setResumo] =
    useState<ResumoFinanceiro | null>(null);

  const [busca, setBusca] = useState('');

  const [modalAberto, setModalAberto] =
    useState(false);

  const [novoLancamento, setNovoLancamento] =
    useState({
      clienteId: '',
      descricao: '',
      documento: '',
      valor: '',
      vencimento: '',
      pagamento: '',
      status: 'A_RECEBER' as StatusFinanceiro,
    });

  function getToken() {
    return localStorage.getItem('token');
  }

  async function apiRequest(
    endpoint: string,
    options: RequestInit = {}
  ) {
    const response = await fetch(
      `${API_URL}${endpoint}`,
      {
        ...options,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${getToken()}`,
          ...(options.headers || {}),
        },
      }
    );

    if (!response.ok) {
      const erro = await response
        .json()
        .catch(() => null);

      throw new Error(
        erro?.message ||
          erro?.erro ||
          'Erro na API'
      );
    }

    return response.json();
  }

  async function carregarDados() {
    try {
      const [
        financeiroData,
        resumoData,
      ] = await Promise.all([
        apiRequest('/financeiro'),
        apiRequest('/financeiro/resumo'),
      ]);

      const listaFinanceiro = Array.isArray(
        financeiroData
      )
        ? financeiroData
        : financeiroData?.financeiros ||
          financeiroData?.lancamentos ||
          financeiroData?.data ||
          [];

      setLancamentos(
        Array.isArray(listaFinanceiro)
          ? listaFinanceiro
          : []
      );

      setResumo(resumoData);
    } catch (error) {
      console.error(error);

      setLancamentos([]);
      setResumo(null);
    }
  }

  useEffect(() => {
    carregarDados();
  }, []);

  useEffect(() => {
    const termo = buscaCliente.trim();

    if (!modalAberto || novoLancamento.clienteId || termo.length < 3) {
      setClientesEncontrados([]);
      setBuscandoClientes(false);
      return;
    }

    let consultaAtiva = true;
    const temporizador = window.setTimeout(async () => {
      try {
        setBuscandoClientes(true);
        const resultado = await apiRequest(
          `/clientes/busca?q=${encodeURIComponent(termo)}&limit=20`
        );

        if (consultaAtiva) {
          setClientesEncontrados(Array.isArray(resultado) ? resultado : []);
          setMostrarClientes(true);
        }
      } catch (error) {
        console.error(error);
        if (consultaAtiva) setClientesEncontrados([]);
      } finally {
        if (consultaAtiva) setBuscandoClientes(false);
      }
    }, 300);

    return () => {
      consultaAtiva = false;
      window.clearTimeout(temporizador);
    };
  }, [buscaCliente, modalAberto, novoLancamento.clienteId]);

  function nomeCliente(cliente?: Cliente) {
    return (
      cliente?.nomeFantasia ||
      cliente?.razaoSocial ||
      cliente?.nome ||
      'Não definido'
    );
  }

  const lancamentosFiltrados = useMemo(() => {
    return lancamentos.filter((item) => {
      const texto = busca.toLowerCase();

      return (
        nomeCliente(item.cliente)
          .toLowerCase()
          .includes(texto) ||
        item.descricao
          .toLowerCase()
          .includes(texto) ||
        String(item.documento || '')
          .toLowerCase()
          .includes(texto) ||
        item.status
          .toLowerCase()
          .includes(texto)
      );
    });
  }, [lancamentos, busca]);

  const recebido = resumo?.recebido || 0;

  const aReceber = resumo?.aReceber || 0;

  const atrasado = resumo?.atrasado || 0;

  const total = resumo?.total || 0;

  const dadosGrafico =
    resumo?.grafico?.map((item) => ({
      ...item,
      cor:
        item.nome === 'Recebido'
          ? '#16a34a'
          : item.nome === 'A receber'
          ? '#ca8a04'
          : item.nome === 'Atrasado'
          ? '#dc2626'
          : '#172E49',
    })) || [];

  function formatarMoeda(valor: number) {
    return valor.toLocaleString('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    });
  }

  async function criarLancamento() {
    try {
      await apiRequest('/financeiro', {
        method: 'POST',
        body: JSON.stringify({
          clienteId: Number(
            novoLancamento.clienteId
          ),
          descricao:
            novoLancamento.descricao,
          documento:
            novoLancamento.documento,
          valor: normalizarValor(
            novoLancamento.valor
          ),
          vencimento:
            novoLancamento.vencimento,
          pagamento:
            novoLancamento.pagamento ||
            null,
          status: novoLancamento.status,
        }),
      });

      setModalAberto(false);

      setNovoLancamento({
        clienteId: '',
        descricao: '',
        documento: '',
        valor: '',
        vencimento: '',
        pagamento: '',
        status: 'A_RECEBER',
      });
      setBuscaCliente('');
      setClientesEncontrados([]);
      setMostrarClientes(false);

      await carregarDados();
    } catch (error) {
      console.error(error);

      alert('Erro ao criar lançamento.');
    }
  }

  async function excluirLancamento(
    id: number
  ) {
    if (
      !confirm(
        'Deseja excluir este lançamento?'
      )
    ) {
      return;
    }

    try {
      await apiRequest(`/financeiro/${id}`, {
        method: 'DELETE',
      });

      await carregarDados();
    } catch (error) {
      console.error(error);

      alert('Erro ao excluir lançamento.');
    }
  }

  function badgeStatus(status: string) {
    if (status === 'RECEBIDO') {
      return 'bg-green-100 text-green-700';
    }

    if (status === 'A_RECEBER') {
      return 'bg-yellow-100 text-yellow-700';
    }

    return 'bg-red-100 text-red-700';
  }

  function textoStatus(status: string) {
    if (status === 'RECEBIDO') {
      return 'Recebido';
    }

    if (status === 'A_RECEBER') {
      return 'A receber';
    }

    return 'Atrasado';
  }

  function formatarData(
    data?: string | null
  ) {
    if (!data) {
      return '-';
    }

    const dataFormatada = new Date(data);

    if (
      Number.isNaN(dataFormatada.getTime())
    ) {
      return '-';
    }

    return dataFormatada.toLocaleDateString(
      'pt-BR'
    );
  }

  return (
    <div className="min-h-screen bg-[#F5F7FA]">
      <Sidebar />

      <main className="ml-[260px] p-8">
        <header className="mb-10">
          <h1 className="text-3xl font-bold text-[#172E49]">
            Financeiro
          </h1>

          <p className="text-gray-600">
            Controle financeiro do escritório
          </p>
        </header>

        <section className="mb-8 grid grid-cols-1 gap-5 md:grid-cols-4">
          <CardFinanceiro
            titulo="Recebido"
            valor={formatarMoeda(recebido)}
            cor="green"
          />

          <CardFinanceiro
            titulo="A receber"
            valor={formatarMoeda(aReceber)}
            cor="yellow"
          />

          <CardFinanceiro
            titulo="Atrasado"
            valor={formatarMoeda(atrasado)}
            cor="red"
          />

          <CardFinanceiro
            titulo="Total"
            valor={formatarMoeda(total)}
            cor="default"
          />
        </section>

        <section className="rounded-3xl bg-white p-6 shadow-sm">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold text-[#172E49]">
                Lançamentos financeiros
              </h2>

              <p className="text-gray-500">
                Controle recebimentos,
                vencimentos e status financeiros.
              </p>
            </div>

            <button
              onClick={() =>
                setModalAberto(true)
              }
              className="rounded-2xl bg-[#172E49] px-6 py-4 font-semibold text-white hover:bg-[#0f2238]"
            >
              + Novo lançamento
            </button>
          </div>

          <div className="mb-6 flex items-center justify-between gap-4">
            <input
              value={busca}
              onChange={(e) =>
                setBusca(e.target.value)
              }
              placeholder="Buscar por cliente, descrição, documento ou status..."
              className="w-full max-w-xl rounded-2xl border border-gray-200 px-4 py-3 outline-none focus:border-[#172E49]"
            />

            <div className="rounded-full bg-gray-100 px-4 py-2 text-sm font-semibold text-[#172E49]">
              {lancamentosFiltrados.length}{' '}
              resultados
            </div>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-gray-100">
            <table className="min-w-full">
              <thead className="bg-gray-50">
                <tr className="text-left text-sm text-gray-600">
                  <th className="px-5 py-4">
                    Cliente
                  </th>

                  <th className="px-5 py-4">
                    Descrição
                  </th>

                  <th className="px-5 py-4">
                    Documento
                  </th>

                  <th className="px-5 py-4">
                    Status
                  </th>

                  <th className="px-5 py-4">
                    Vencimento
                  </th>

                  <th className="px-5 py-4">
                    Valor
                  </th>

                  <th className="px-5 py-4">
                    Ações
                  </th>
                </tr>
              </thead>

              <tbody>
                {lancamentosFiltrados.length ===
                0 ? (
                  <tr>
                    <td
                      colSpan={7}
                      className="px-5 py-10 text-center text-sm text-gray-500"
                    >
                      Nenhum lançamento financeiro
                      encontrado.
                    </td>
                  </tr>
                ) : (
                  lancamentosFiltrados.map(
                    (item) => (
                      <tr
                        key={item.id}
                        className="border-t border-gray-100 text-sm"
                      >
                        <td className="px-5 py-4 font-semibold text-[#172E49]">
                          {nomeCliente(
                            item.cliente
                          )}
                        </td>

                        <td className="px-5 py-4">
                          {item.descricao}
                        </td>

                        <td className="px-5 py-4">
                          {item.documento ||
                            '-'}
                        </td>

                        <td className="px-5 py-4">
                          <span
                            className={`rounded-full px-3 py-1 text-xs font-bold ${badgeStatus(
                              item.status
                            )}`}
                          >
                            {textoStatus(
                              item.status
                            )}
                          </span>
                        </td>

                        <td className="px-5 py-4">
                          {formatarData(
                            item.vencimento
                          )}
                        </td>

                        <td className="px-5 py-4 font-bold text-[#172E49]">
                          {formatarMoeda(
                            normalizarValor(
                              item.valor
                            )
                          )}
                        </td>

                        <td className="px-5 py-4">
                          <button
                            onClick={() =>
                              excluirLancamento(
                                item.id
                              )
                            }
                            aria-label="Excluir lançamento"
                            title="Excluir"
                            className="flex h-9 w-9 items-center justify-center rounded-xl bg-red-50 text-red-600 transition hover:bg-red-600 hover:text-white"
                          >
                            <Trash2 size={16} />
                          </button>
                        </td>
                      </tr>
                    )
                  )
                )}
              </tbody>
            </table>
          </div>
        </section>

        <section className="mt-8 rounded-3xl bg-white p-6 shadow-sm">
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-[#172E49]">
              Resumo financeiro
            </h2>

            <p className="text-gray-500">
              Comparativo dos valores dos
              quatro cards financeiros.
            </p>
          </div>

          <div className="h-[350px] w-full">
            <ResponsiveContainer
              width="100%"
              height="100%"
            >
              <BarChart data={dadosGrafico}>
                <XAxis dataKey="nome" />

                <YAxis />

                <Tooltip
                  formatter={(value) =>
                    Number(
                      value
                    ).toLocaleString(
                      'pt-BR',
                      {
                        style: 'currency',
                        currency: 'BRL',
                      }
                    )
                  }
                />

                <Bar
                  dataKey="valor"
                  radius={[10, 10, 0, 0]}
                >
                  {dadosGrafico.map(
                    (item) => (
                      <Cell
                        key={item.nome}
                        fill={item.cor}
                      />
                    )
                  )}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        {modalAberto && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-6">
            <div className="max-h-[95vh] w-full max-w-4xl overflow-y-auto rounded-3xl bg-white p-8">
              <div className="mb-8 flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-bold text-[#172E49]">
                    Novo lançamento
                  </h2>

                  <p className="text-gray-500">
                    Cadastre um novo
                    lançamento financeiro.
                  </p>
                </div>

                <button
                  onClick={() =>
                    setModalAberto(false)
                  }
                  className="rounded-xl px-4 py-2 hover:bg-gray-100"
                >
                  ✕
                </button>
              </div>

              <div className="space-y-5">
                <div>
                  <label className="mb-2 block font-semibold">
                    Cliente
                  </label>

                  <div className="relative">
                    <input
                      value={buscaCliente}
                      role="combobox"
                      aria-autocomplete="list"
                      aria-expanded={mostrarClientes}
                      aria-controls="clientes-financeiro"
                      autoComplete="off"
                      placeholder="Digite ao menos 3 caracteres"
                      onFocus={() => setMostrarClientes(true)}
                      onBlur={() => window.setTimeout(() => setMostrarClientes(false), 150)}
                      onChange={(e) => {
                        setBuscaCliente(e.target.value);
                        setNovoLancamento({ ...novoLancamento, clienteId: '' });
                        setMostrarClientes(true);
                      }}
                      className="w-full rounded-2xl border border-gray-200 px-4 py-4 outline-none focus:border-[#172E49]"
                    />

                    {mostrarClientes && buscaCliente.trim().length >= 3 && !novoLancamento.clienteId && (
                      <div
                        id="clientes-financeiro"
                        role="listbox"
                        className="absolute z-20 mt-2 max-h-64 w-full overflow-y-auto rounded-2xl border border-gray-200 bg-white p-2 shadow-lg"
                      >
                        {buscandoClientes ? (
                          <p className="px-3 py-3 text-sm text-gray-500">Buscando clientes...</p>
                        ) : clientesEncontrados.length === 0 ? (
                          <p className="px-3 py-3 text-sm text-gray-500">Nenhum cliente encontrado.</p>
                        ) : (
                          clientesEncontrados.map((cliente) => (
                            <button
                              key={cliente.id}
                              type="button"
                              role="option"
                              onMouseDown={(e) => e.preventDefault()}
                              onClick={() => {
                                setNovoLancamento({
                                  ...novoLancamento,
                                  clienteId: String(cliente.id),
                                });
                                setBuscaCliente(nomeCliente(cliente));
                                setClientesEncontrados([]);
                                setMostrarClientes(false);
                              }}
                              className="block w-full rounded-xl px-3 py-3 text-left text-sm font-semibold text-gray-700 hover:bg-[#172E49]/10 hover:text-[#172E49]"
                            >
                              {nomeCliente(cliente)}
                            </button>
                          ))
                        )}
                      </div>
                    )}
                  </div>
                </div>

                <div>
                  <label className="mb-2 block font-semibold">
                    Descrição
                  </label>

                  <input
                    value={
                      novoLancamento.descricao
                    }
                    onChange={(e) =>
                      setNovoLancamento({
                        ...novoLancamento,
                        descricao:
                          e.target.value,
                      })
                    }
                    placeholder="Ex: Honorários contábeis"
                    className="w-full rounded-2xl border border-gray-200 px-4 py-4 outline-none focus:border-[#172E49]"
                  />
                </div>

                <div>
                  <label className="mb-2 block font-semibold">
                    Documento
                  </label>

                  <input
                    value={
                      novoLancamento.documento
                    }
                    onChange={(e) =>
                      setNovoLancamento({
                        ...novoLancamento,
                        documento:
                          e.target.value,
                      })
                    }
                    placeholder="Ex: NF 001"
                    className="w-full rounded-2xl border border-gray-200 px-4 py-4 outline-none focus:border-[#172E49]"
                  />
                </div>

                <div>
                  <label className="mb-2 block font-semibold">
                    Valor
                  </label>

                  <input
                    value={
                      novoLancamento.valor
                    }
                    onChange={(e) =>
                      setNovoLancamento({
                        ...novoLancamento,
                        valor:
                          e.target.value,
                      })
                    }
                    placeholder="Ex: 2500,00"
                    className="w-full rounded-2xl border border-gray-200 px-4 py-4 outline-none focus:border-[#172E49]"
                  />
                </div>

                <div>
                  <label className="mb-2 block font-semibold">
                    Vencimento
                  </label>

                  <input
                    type="date"
                    value={
                      novoLancamento.vencimento
                    }
                    onChange={(e) =>
                      setNovoLancamento({
                        ...novoLancamento,
                        vencimento:
                          e.target.value,
                      })
                    }
                    className="w-full rounded-2xl border border-gray-200 px-4 py-4 outline-none focus:border-[#172E49]"
                  />
                </div>

                <div>
                  <label className="mb-2 block font-semibold">
                    Pagamento
                  </label>

                  <input
                    type="date"
                    value={
                      novoLancamento.pagamento
                    }
                    onChange={(e) =>
                      setNovoLancamento({
                        ...novoLancamento,
                        pagamento:
                          e.target.value,
                      })
                    }
                    className="w-full rounded-2xl border border-gray-200 px-4 py-4 outline-none focus:border-[#172E49]"
                  />
                </div>

                <div>
                  <label className="mb-2 block font-semibold">
                    Status
                  </label>

                  <select
                    value={
                      novoLancamento.status
                    }
                    onChange={(e) =>
                      setNovoLancamento({
                        ...novoLancamento,
                        status:
                          e.target
                            .value as StatusFinanceiro,
                      })
                    }
                    className="w-full rounded-2xl border border-gray-200 px-4 py-4 outline-none focus:border-[#172E49]"
                  >
                    <option value="RECEBIDO">
                      Recebido
                    </option>

                    <option value="A_RECEBER">
                      A receber
                    </option>

                    <option value="ATRASADO">
                      Atrasado
                    </option>
                  </select>
                </div>
              </div>

              <div className="mt-8 flex justify-end gap-3">
                <button
                  onClick={() =>
                    setModalAberto(false)
                  }
                  className="rounded-2xl border border-gray-300 px-6 py-3 font-semibold text-gray-600"
                >
                  Cancelar
                </button>

                <button
                  onClick={criarLancamento}
                  className="rounded-2xl bg-[#172E49] px-6 py-3 font-semibold text-white hover:bg-[#0f2238]"
                >
                  Salvar lançamento
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

function CardFinanceiro({
  titulo,
  valor,
  cor,
}: {
  titulo: string;
  valor: string;
  cor:
    | 'green'
    | 'yellow'
    | 'red'
    | 'default';
}) {
  const estilos = {
    green:
      'border-green-100 bg-green-50 text-green-700',

    yellow:
      'border-yellow-100 bg-yellow-50 text-yellow-700',

    red:
      'border-red-100 bg-red-50 text-red-700',

    default:
      'border-gray-100 bg-white text-[#172E49]',
  };

  return (
    <div
      className={`rounded-3xl border p-6 shadow-sm ${estilos[cor]}`}
    >
      <p className="text-sm font-semibold">
        {titulo}
      </p>

      <h3 className="mt-4 text-xl font-bold">
        {valor}
      </h3>
    </div>
  );
}
