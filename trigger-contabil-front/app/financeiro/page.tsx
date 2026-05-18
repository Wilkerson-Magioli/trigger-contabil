'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';

type Cliente = {
  id: number;
  nome?: string;
  razaoSocial?: string;
  nomeFantasia?: string;
};

type Lancamento = {
  id: number;
  descricao: string;
  documento: string;
  valor: number;
  status: 'RECEBIDO' | 'A_RECEBER' | 'ATRASADO';
  vencimento: string;
  pagamento?: string | null;
  cliente?: Cliente;
};

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

export default function FinanceiroPage() {
  const router = useRouter();

  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [lancamentos, setLancamentos] = useState<Lancamento[]>([]);
  const [busca, setBusca] = useState('');
  const [modalAberto, setModalAberto] = useState(false);

  const [novoLancamento, setNovoLancamento] = useState({
    clienteId: '',
    descricao: '',
    documento: '',
    valor: '',
    vencimento: '',
    pagamento: '',
    status: 'A_RECEBER',
  });

  function getToken() {
    return localStorage.getItem('token');
  }

  function sair() {
    localStorage.removeItem('token');
    localStorage.removeItem('usuario');

    router.push('/login');
  }

  async function apiRequest(endpoint: string, options: RequestInit = {}) {
    const response = await fetch(`${API_URL}${endpoint}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${getToken()}`,
        ...(options.headers || {}),
      },
    });

    if (!response.ok) {
      throw new Error('Erro na API');
    }

    return response.json();
  }

  async function carregarDados() {
    try {
      const [financeiroData, clientesData] = await Promise.all([
        apiRequest('/financeiro'),
        apiRequest('/clientes'),
      ]);

      setLancamentos(financeiroData);
      setClientes(clientesData);
    } catch (error) {
      console.error(error);
    }
  }

  useEffect(() => {
    carregarDados();
  }, []);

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
        nomeCliente(item.cliente).toLowerCase().includes(texto) ||
        item.descricao.toLowerCase().includes(texto) ||
        item.documento.toLowerCase().includes(texto) ||
        item.status.toLowerCase().includes(texto)
      );
    });
  }, [lancamentos, busca]);

  const recebido = lancamentos
    .filter((item) => item.status === 'RECEBIDO')
    .reduce((acc, item) => acc + Number(item.valor), 0);

  const aReceber = lancamentos
    .filter((item) => item.status === 'A_RECEBER')
    .reduce((acc, item) => acc + Number(item.valor), 0);

  const atrasado = lancamentos
    .filter((item) => item.status === 'ATRASADO')
    .reduce((acc, item) => acc + Number(item.valor), 0);

  const total = recebido + aReceber + atrasado;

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
          clienteId: Number(novoLancamento.clienteId),
          descricao: novoLancamento.descricao,
          documento: novoLancamento.documento,
          valor: Number(
            novoLancamento.valor.replace('.', '').replace(',', '.')
          ),
          vencimento: novoLancamento.vencimento,
          pagamento: novoLancamento.pagamento || null,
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

      carregarDados();
    } catch (error) {
      console.error(error);
      alert('Erro ao criar lançamento.');
    }
  }

  async function excluirLancamento(id: number) {
    if (!confirm('Deseja excluir este lançamento?')) {
      return;
    }

    try {
      await apiRequest(`/financeiro/${id}`, {
        method: 'DELETE',
      });

      carregarDados();
    } catch (error) {
      console.error(error);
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

  const menu = [
    { nome: 'Dashboard', href: '/dashboard' },
    { nome: 'Clientes', href: '/clientes' },
    { nome: 'Tarefas', href: '/tarefas' },
    { nome: 'Documentos', href: '/documentos' },
    { nome: 'Financeiro', href: '/financeiro' },
    { nome: 'Notificações', href: '/notificacoes' },
    { nome: 'Comunicados', href: '/comunicados' },
    { nome: 'Arquivos', href: '/arquivos' },
  ];

  return (
    <div className="min-h-screen bg-[#F5F7FA]">
      <aside className="fixed left-0 top-0 z-40 h-screen w-[260px] bg-[#172E49] px-8 py-12 text-white">
        <div className="mb-14">
          <h1 className="text-4xl font-bold">
            Trigger<span className="text-yellow-400">.</span>
          </h1>

          <p className="text-xs font-semibold">Contábil</p>
        </div>

        <nav className="space-y-4 text-sm">
          {menu.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`block rounded-md px-3 py-2 transition ${
                item.href === '/financeiro'
                  ? 'bg-white/15 font-semibold'
                  : 'hover:bg-white/10'
              }`}
            >
              {item.nome}
            </Link>
          ))}
        </nav>

        <div className="absolute bottom-10 left-8 right-8 border-t border-white/20 pt-6 text-sm">
          <p className="font-bold">Wilkerson</p>
          <p>Administrador</p>
          <p>Trigger Contábil</p>

          <button
            onClick={sair}
            className="mt-5 block font-bold text-white hover:text-yellow-300"
          >
            Sair
          </button>

          <p className="mt-5 text-xs text-white/70">Trigger Contábil</p>
          <p className="text-xs text-white/70">v1.0.0</p>
        </div>
      </aside>

      <main className="ml-[260px] p-8">
        <header className="mb-10">
          <h1 className="text-3xl font-bold">Financeiro</h1>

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
                Controle recebimentos, vencimentos e status financeiros.
              </p>
            </div>

            <button
              onClick={() => setModalAberto(true)}
              className="rounded-2xl bg-[#172E49] px-6 py-4 font-semibold text-white hover:bg-[#0f2238]"
            >
              + Novo lançamento
            </button>
          </div>

          <div className="mb-6 flex items-center justify-between">
            <input
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              placeholder="Buscar por cliente, descrição, documento ou status..."
              className="w-full max-w-xl rounded-2xl border border-gray-200 px-4 py-3 outline-none"
            />

            <div className="rounded-full bg-gray-100 px-4 py-2 text-sm font-semibold text-[#172E49]">
              {lancamentosFiltrados.length} resultados
            </div>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-gray-100">
            <table className="min-w-full">
              <thead className="bg-gray-50">
                <tr className="text-left text-sm text-gray-600">
                  <th className="px-5 py-4">Cliente</th>
                  <th className="px-5 py-4">Descrição</th>
                  <th className="px-5 py-4">Documento</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4">Vencimento</th>
                  <th className="px-5 py-4">Valor</th>
                  <th className="px-5 py-4">Ações</th>
                </tr>
              </thead>

              <tbody>
                {lancamentosFiltrados.map((item) => (
                  <tr
                    key={item.id}
                    className="border-t border-gray-100 text-sm"
                  >
                    <td className="px-5 py-4 font-semibold text-[#172E49]">
                      {nomeCliente(item.cliente)}
                    </td>

                    <td className="px-5 py-4">{item.descricao}</td>

                    <td className="px-5 py-4">{item.documento}</td>

                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-bold ${badgeStatus(
                          item.status
                        )}`}
                      >
                        {item.status === 'RECEBIDO'
                          ? 'Recebido'
                          : item.status === 'A_RECEBER'
                          ? 'A receber'
                          : 'Atrasado'}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      {new Date(item.vencimento).toLocaleDateString('pt-BR')}
                    </td>

                    <td className="px-5 py-4 font-bold text-[#172E49]">
                      {formatarMoeda(Number(item.valor))}
                    </td>

                    <td className="px-5 py-4">
                      <button
                        onClick={() => excluirLancamento(item.id)}
                        className="rounded-xl bg-red-50 px-4 py-2 text-sm font-semibold text-red-600 hover:bg-red-100"
                      >
                        Excluir
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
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
                    Cadastre um novo lançamento financeiro.
                  </p>
                </div>

                <button
                  onClick={() => setModalAberto(false)}
                  className="rounded-xl px-4 py-2 hover:bg-gray-100"
                >
                  ✕
                </button>
              </div>

              <div className="space-y-5">
                <div>
                  <label className="mb-2 block font-semibold">Cliente</label>

                  <select
                    value={novoLancamento.clienteId}
                    onChange={(e) =>
                      setNovoLancamento({
                        ...novoLancamento,
                        clienteId: e.target.value,
                      })
                    }
                    className="w-full rounded-2xl border border-gray-200 px-4 py-4 outline-none"
                  >
                    <option value="">Selecione o cliente</option>

                    {clientes.map((cliente) => (
                      <option key={cliente.id} value={cliente.id}>
                        {nomeCliente(cliente)}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-2 block font-semibold">Descrição</label>

                  <input
                    value={novoLancamento.descricao}
                    onChange={(e) =>
                      setNovoLancamento({
                        ...novoLancamento,
                        descricao: e.target.value,
                      })
                    }
                    placeholder="Ex: Honorários contábeis"
                    className="w-full rounded-2xl border border-gray-200 px-4 py-4 outline-none"
                  />
                </div>

                <div>
                  <label className="mb-2 block font-semibold">Documento</label>

                  <input
                    value={novoLancamento.documento}
                    onChange={(e) =>
                      setNovoLancamento({
                        ...novoLancamento,
                        documento: e.target.value,
                      })
                    }
                    placeholder="Ex: NF 001"
                    className="w-full rounded-2xl border border-gray-200 px-4 py-4 outline-none"
                  />
                </div>

                <div>
                  <label className="mb-2 block font-semibold">Valor</label>

                  <input
                    value={novoLancamento.valor}
                    onChange={(e) =>
                      setNovoLancamento({
                        ...novoLancamento,
                        valor: e.target.value,
                      })
                    }
                    placeholder="Ex: 2500.00"
                    className="w-full rounded-2xl border border-gray-200 px-4 py-4 outline-none"
                  />
                </div>

                <div>
                  <label className="mb-2 block font-semibold">
                    Vencimento
                  </label>

                  <input
                    type="date"
                    value={novoLancamento.vencimento}
                    onChange={(e) =>
                      setNovoLancamento({
                        ...novoLancamento,
                        vencimento: e.target.value,
                      })
                    }
                    className="w-full rounded-2xl border border-gray-200 px-4 py-4 outline-none"
                  />
                </div>

                <div>
                  <label className="mb-2 block font-semibold">
                    Pagamento
                  </label>

                  <input
                    type="date"
                    value={novoLancamento.pagamento}
                    onChange={(e) =>
                      setNovoLancamento({
                        ...novoLancamento,
                        pagamento: e.target.value,
                      })
                    }
                    className="w-full rounded-2xl border border-gray-200 px-4 py-4 outline-none"
                  />
                </div>

                <div>
                  <label className="mb-2 block font-semibold">Status</label>

                  <select
                    value={novoLancamento.status}
                    onChange={(e) =>
                      setNovoLancamento({
                        ...novoLancamento,
                        status: e.target.value,
                      })
                    }
                    className="w-full rounded-2xl border border-gray-200 px-4 py-4 outline-none"
                  >
                    <option value="RECEBIDO">Recebido</option>
                    <option value="A_RECEBER">A receber</option>
                    <option value="ATRASADO">Atrasado</option>
                  </select>
                </div>
              </div>

              <div className="mt-8 flex justify-end gap-3">
                <button
                  onClick={() => setModalAberto(false)}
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
  cor: 'green' | 'yellow' | 'red' | 'default';
}) {
  const estilos = {
    green: 'border-green-100 bg-green-50 text-green-700',
    yellow: 'border-yellow-100 bg-yellow-50 text-yellow-700',
    red: 'border-red-100 bg-red-50 text-red-700',
    default: 'border-gray-100 bg-white text-[#172E49]',
  };

  return (
    <div
      className={`rounded-3xl border p-6 shadow-sm ${estilos[cor]}`}
    >
      <p className="text-sm font-semibold">{titulo}</p>

      <h3 className="mt-4 text-xl font-bold">{valor}</h3>
    </div>
  );
}