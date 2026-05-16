"use client";

import { useEffect, useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
  CartesianGrid,
} from "recharts";

import {
  Banknote,
  CheckCircle2,
  Edit3,
  Plus,
  Receipt,
  Search,
  Trash2,
  TrendingDown,
  TrendingUp,
  Wallet,
  X,
} from "lucide-react";

import { toast } from "sonner";

import { Sidebar } from "../../components/Sidebar";
import { Header } from "../../components/Header";
import { apiFetch } from "../../services/api";

type Cliente = {
  id: number;
  nome?: string;
  razaoSocial?: string;
  nomeFantasia?: string;
};

type Financeiro = {
  id: number;
  descricao: string;
  documento?: string | null;
  valor: number | string;
  vencimento: string;
  pagamento?: string | null;
  status: "RECEBIDO" | "A_RECEBER" | "ATRASADO" | "CANCELADO";
  clienteId: number;
  cliente?: Cliente | null;
};

type Resumo = {
  recebido: number;
  aReceber: number;
  atrasado: number;
  cancelado: number;
  total: number;
};

const resumoInicial: Resumo = {
  recebido: 0,
  aReceber: 0,
  atrasado: 0,
  cancelado: 0,
  total: 0,
};

function formatarMoeda(valor: number) {
  return valor.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

function formatarData(data?: string | null) {
  if (!data) return "-";
  return data.substring(0, 10).split("-").reverse().join("/");
}

function nomeCliente(cliente?: Cliente | null, clienteId?: number) {
  return (
    cliente?.nome ||
    cliente?.razaoSocial ||
    cliente?.nomeFantasia ||
    `Cliente ${clienteId || ""}`
  );
}

function textoStatus(status: string) {
  if (status === "RECEBIDO") return "Recebido";
  if (status === "A_RECEBER") return "A receber";
  if (status === "ATRASADO") return "Atrasado";
  if (status === "CANCELADO") return "Cancelado";
  return status;
}

function corStatus(status: string) {
  if (status === "RECEBIDO") return "bg-green-100 text-green-700";
  if (status === "A_RECEBER") return "bg-yellow-100 text-yellow-700";
  if (status === "ATRASADO") return "bg-red-100 text-red-700";
  if (status === "CANCELADO") return "bg-gray-100 text-gray-700";
  return "bg-gray-100 text-gray-600";
}

export default function FinanceiroPage() {
  const [registros, setRegistros] = useState<Financeiro[]>([]);
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [resumo, setResumo] = useState<Resumo>(resumoInicial);
  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [editando, setEditando] = useState<Financeiro | null>(null);

  const [descricao, setDescricao] = useState("");
  const [documento, setDocumento] = useState("");
  const [valor, setValor] = useState("");
  const [vencimento, setVencimento] = useState("");
  const [pagamento, setPagamento] = useState("");
  const [status, setStatus] = useState("A_RECEBER");
  const [clienteId, setClienteId] = useState("");

  const [busca, setBusca] = useState("");
  const [carregando, setCarregando] = useState(true);

  async function carregarDados() {
    try {
      setCarregando(true);

      const [listaFinanceiro, resumoApi, listaClientes] = await Promise.all([
        apiFetch("/financeiro"),
        apiFetch("/financeiro/resumo"),
        apiFetch("/clientes"),
      ]);

      setRegistros(Array.isArray(listaFinanceiro) ? listaFinanceiro : []);

      setResumo({
        recebido: Number(resumoApi?.recebido || 0),
        aReceber: Number(resumoApi?.aReceber || 0),
        atrasado: Number(resumoApi?.atrasado || 0),
        cancelado: Number(resumoApi?.cancelado || 0),
        total: Number(resumoApi?.total || 0),
      });

      setClientes(Array.isArray(listaClientes) ? listaClientes : []);
    } catch (error) {
      console.error(error);
      toast.error("Erro ao carregar dados financeiros.");
    } finally {
      setCarregando(false);
    }
  }

  useEffect(() => {
    carregarDados();
  }, []);

  function limparFormulario() {
    setDescricao("");
    setDocumento("");
    setValor("");
    setVencimento("");
    setPagamento("");
    setStatus("A_RECEBER");
    setClienteId("");
    setEditando(null);
  }

  function abrirNovo() {
    limparFormulario();
    setMostrarFormulario(true);
  }

  function abrirEditar(item: Financeiro) {
    setEditando(item);
    setDescricao(item.descricao || "");
    setDocumento(item.documento || "");
    setValor(String(item.valor || ""));
    setVencimento(item.vencimento ? item.vencimento.substring(0, 10) : "");
    setPagamento(item.pagamento ? item.pagamento.substring(0, 10) : "");
    setStatus(item.status || "A_RECEBER");
    setClienteId(String(item.clienteId || ""));
    setMostrarFormulario(true);
  }

  function fecharFormulario() {
    setMostrarFormulario(false);
    limparFormulario();
  }

  async function salvarFinanceiro(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!clienteId || !descricao || !valor || !vencimento) {
      toast.warning("Preencha cliente, descrição, valor e vencimento.");
      return;
    }

    const toastId = toast.loading(
      editando ? "Atualizando lançamento..." : "Criando lançamento..."
    );

    try {
      const body = {
        descricao,
        documento,
        valor,
        vencimento,
        pagamento: pagamento || undefined,
        status,
        clienteId: Number(clienteId),
      };

      if (editando) {
        await apiFetch(`/financeiro/${editando.id}`, {
          method: "PUT",
          body: JSON.stringify(body),
        });

        toast.success("Registro financeiro atualizado com sucesso.", {
          id: toastId,
        });
      } else {
        await apiFetch("/financeiro", {
          method: "POST",
          body: JSON.stringify(body),
        });

        toast.success("Registro financeiro criado com sucesso.", {
          id: toastId,
        });
      }

      setMostrarFormulario(false);
      limparFormulario();
      await carregarDados();
    } catch (error) {
      console.error(error);

      toast.error(
        editando
          ? "Erro ao atualizar registro financeiro."
          : "Erro ao criar registro financeiro.",
        { id: toastId }
      );
    }
  }

  async function excluirFinanceiro(id: number) {
    const confirmou = window.confirm("Deseja excluir este registro financeiro?");
    if (!confirmou) return;

    try {
      await apiFetch(`/financeiro/${id}`, {
        method: "DELETE",
      });

      toast.success("Registro financeiro excluído com sucesso.");
      await carregarDados();
    } catch (error) {
      console.error(error);
      toast.error("Erro ao excluir registro financeiro.");
    }
  }

  const cards = [
    {
      titulo: "Recebido",
      valor: formatarMoeda(resumo.recebido),
      cor: "text-green-700",
      fundo: "bg-green-50",
      borda: "border-green-100",
      icone: <TrendingUp size={24} />,
    },
    {
      titulo: "A receber",
      valor: formatarMoeda(resumo.aReceber),
      cor: "text-yellow-700",
      fundo: "bg-yellow-50",
      borda: "border-yellow-100",
      icone: <Wallet size={24} />,
    },
    {
      titulo: "Atrasado",
      valor: formatarMoeda(resumo.atrasado),
      cor: "text-red-700",
      fundo: "bg-red-50",
      borda: "border-red-100",
      icone: <TrendingDown size={24} />,
    },
    {
      titulo: "Cancelado",
      valor: formatarMoeda(resumo.cancelado),
      cor: "text-gray-700",
      fundo: "bg-gray-50",
      borda: "border-gray-200",
      icone: <X size={24} />,
    },
    {
      titulo: "Total",
      valor: formatarMoeda(resumo.total),
      cor: "text-[#172E49]",
      fundo: "bg-white",
      borda: "border-gray-100",
      icone: <Banknote size={24} />,
    },
  ];

  const dadosGrafico = [
    { nome: "Recebido", valor: resumo.recebido, cor: "#22C55E" },
    { nome: "A receber", valor: resumo.aReceber, cor: "#EAB308" },
    { nome: "Atrasado", valor: resumo.atrasado, cor: "#EF4444" },
    { nome: "Cancelado", valor: resumo.cancelado, cor: "#6B7280" },
    { nome: "Total", valor: resumo.total, cor: "#172E49" },
  ];

  const registrosFiltrados = registros.filter((item) => {
    const termo = busca.toLowerCase();

    return (
      nomeCliente(item.cliente, item.clienteId).toLowerCase().includes(termo) ||
      item.descricao.toLowerCase().includes(termo) ||
      String(item.documento || "").toLowerCase().includes(termo) ||
      textoStatus(item.status).toLowerCase().includes(termo)
    );
  });

  return (
    <>
      <Sidebar />

      <main className="ml-[260px] min-h-screen bg-[#F5F7FA] p-8 xl:p-12">
        <Header
          title="Financeiro"
          subtitle="Controle financeiro do escritório"
        />

        {!mostrarFormulario ? (
          <>
            <section className="mb-8 grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-5">
              {cards.map((card) => (
                <div
                  key={card.titulo}
                  className={`rounded-2xl border ${card.borda} ${card.fundo} p-5 shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-lg`}
                >
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <p className={`text-sm font-semibold ${card.cor}`}>
                        {card.titulo}
                      </p>

                      <strong className={`mt-3 block text-xl ${card.cor}`}>
                        {carregando ? "..." : card.valor}
                      </strong>
                    </div>

                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-[#172E49] shadow-sm">
                      {card.icone}
                    </div>
                  </div>
                </div>
              ))}
            </section>

            <section className="rounded-3xl border border-gray-100 bg-white p-6 shadow-sm">
              <div className="mb-6 flex flex-col gap-4 border-b border-gray-100 pb-5 xl:flex-row xl:items-center xl:justify-between">
                <div>
                  <h2 className="text-xl font-bold text-[#172E49]">
                    Lançamentos financeiros
                  </h2>

                  <p className="mt-1 text-sm text-gray-500">
                    Controle recebimentos, vencimentos e status financeiros.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={abrirNovo}
                  className="flex items-center justify-center gap-2 rounded-xl bg-[#172E49] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#1F3F63]"
                >
                  <Plus size={18} />
                  Novo lançamento
                </button>
              </div>

              <div className="mb-5 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                <div className="relative w-full md:max-w-md">
                  <Search
                    size={18}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                  />

                  <input
                    value={busca}
                    onChange={(e) => setBusca(e.target.value)}
                    placeholder="Buscar por cliente, descrição, documento ou status..."
                    className="h-11 w-full rounded-xl border border-gray-200 bg-[#F5F7FA] pl-10 pr-4 text-sm outline-none transition focus:border-[#172E49]"
                  />
                </div>

                <span className="rounded-full bg-[#172E49]/10 px-4 py-2 text-xs font-bold text-[#172E49]">
                  {registrosFiltrados.length} resultado
                  {registrosFiltrados.length === 1 ? "" : "s"}
                </span>
              </div>

              <div className="overflow-hidden rounded-2xl border border-gray-100">
                <table className="w-full text-left text-sm">
                  <thead className="bg-[#F5F7FA]">
                    <tr className="text-gray-600">
                      <th className="px-5 py-4">Cliente</th>
                      <th className="px-5 py-4">Descrição</th>
                      <th className="px-5 py-4">Documento</th>
                      <th className="px-5 py-4 text-center">Status</th>
                      <th className="px-5 py-4">Vencimento</th>
                      <th className="px-5 py-4">Valor</th>
                      <th className="px-5 py-4 text-center">Ações</th>
                    </tr>
                  </thead>

                  <tbody>
                    {carregando ? (
                      <tr>
                        <td
                          colSpan={7}
                          className="px-5 py-10 text-center text-gray-500"
                        >
                          Carregando lançamentos...
                        </td>
                      </tr>
                    ) : registrosFiltrados.length === 0 ? (
                      <tr>
                        <td
                          colSpan={7}
                          className="px-5 py-10 text-center text-gray-500"
                        >
                          Nenhum lançamento financeiro encontrado.
                        </td>
                      </tr>
                    ) : (
                      registrosFiltrados.map((item) => (
                        <tr
                          key={item.id}
                          className="border-t border-gray-100 transition hover:bg-[#F5F7FA]"
                        >
                          <td className="px-5 py-4 font-semibold text-gray-800">
                            {nomeCliente(item.cliente, item.clienteId)}
                          </td>

                          <td className="px-5 py-4 text-gray-600">
                            {item.descricao}
                          </td>

                          <td className="px-5 py-4 text-gray-600">
                            {item.documento || "-"}
                          </td>

                          <td className="px-5 py-4 text-center">
                            <span
                              className={`rounded-full px-3 py-1 text-xs font-bold ${corStatus(
                                item.status
                              )}`}
                            >
                              {textoStatus(item.status)}
                            </span>
                          </td>

                          <td className="px-5 py-4 text-gray-600">
                            {formatarData(item.vencimento)}
                          </td>

                          <td className="px-5 py-4 font-bold text-[#172E49]">
                            {formatarMoeda(Number(item.valor))}
                          </td>

                          <td className="px-5 py-4">
                            <div className="flex justify-center gap-2">
                              <button
                                type="button"
                                onClick={() => abrirEditar(item)}
                                className="flex items-center gap-1 rounded-lg bg-[#172E49]/10 px-3 py-2 text-xs font-bold text-[#172E49] transition hover:bg-[#172E49] hover:text-white"
                              >
                                <Edit3 size={14} />
                                Editar
                              </button>

                              <button
                                type="button"
                                onClick={() => excluirFinanceiro(item.id)}
                                className="flex items-center gap-1 rounded-lg bg-red-50 px-3 py-2 text-xs font-bold text-red-600 transition hover:bg-red-600 hover:text-white"
                              >
                                <Trash2 size={14} />
                                Excluir
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </section>

            <section className="mx-auto mt-8 rounded-3xl border border-gray-100 bg-white p-6 shadow-sm">
              <div className="mb-6">
                <h2 className="text-xl font-bold text-[#172E49]">
                  Resumo financeiro
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  Comparativo entre valores recebidos, a receber, atrasados,
                  cancelados e o total.
                </p>
              </div>

              <div className="h-[320px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={dadosGrafico}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="nome" />
                    <YAxis />
                    <Tooltip
                      formatter={(value) => formatarMoeda(Number(value))}
                    />

                    <Bar dataKey="valor" radius={[8, 8, 0, 0]}>
                      {dadosGrafico.map((item) => (
                        <Cell key={item.nome} fill={item.cor} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </section>
          </>
        ) : (
          <form
            onSubmit={salvarFinanceiro}
            className="mx-auto max-w-[820px] rounded-3xl border border-gray-100 bg-white p-6 shadow-sm"
          >
            <div className="mb-6 flex items-center justify-between border-b border-gray-100 pb-5">
              <div>
                <h2 className="text-xl font-bold text-[#172E49]">
                  {editando ? "Editar lançamento" : "Novo lançamento"}
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  Preencha os dados financeiros do cliente.
                </p>
              </div>

              <button
                type="button"
                onClick={fecharFormulario}
                className="flex items-center gap-2 rounded-xl border border-gray-200 px-4 py-2 text-sm font-semibold text-gray-600 transition hover:bg-[#F5F7FA]"
              >
                <X size={16} />
                Voltar
              </button>
            </div>

            <label className="text-sm font-bold text-gray-700">Cliente</label>

            <select
              value={clienteId}
              onChange={(e) => setClienteId(e.target.value)}
              className="mb-4 mt-2 w-full rounded-xl border border-gray-200 bg-[#F5F7FA] px-4 py-3 text-sm outline-none transition focus:border-[#172E49]"
              required
            >
              <option value="">Selecione o cliente</option>

              {clientes.map((cliente) => (
                <option key={cliente.id} value={cliente.id}>
                  {nomeCliente(cliente)}
                </option>
              ))}
            </select>

            <label className="text-sm font-bold text-gray-700">
              Descrição
            </label>

            <input
              value={descricao}
              onChange={(e) => setDescricao(e.target.value)}
              className="mb-4 mt-2 w-full rounded-xl border border-gray-200 bg-[#F5F7FA] px-4 py-3 text-sm outline-none transition focus:border-[#172E49]"
              placeholder="Ex: Honorários contábeis"
              required
            />

            <label className="text-sm font-bold text-gray-700">
              Documento
            </label>

            <input
              value={documento}
              onChange={(e) => setDocumento(e.target.value)}
              className="mb-4 mt-2 w-full rounded-xl border border-gray-200 bg-[#F5F7FA] px-4 py-3 text-sm outline-none transition focus:border-[#172E49]"
              placeholder="Ex: NF 001"
            />

            <label className="text-sm font-bold text-gray-700">Valor</label>

            <input
              value={valor}
              onChange={(e) => setValor(e.target.value)}
              className="mb-4 mt-2 w-full rounded-xl border border-gray-200 bg-[#F5F7FA] px-4 py-3 text-sm outline-none transition focus:border-[#172E49]"
              placeholder="Ex: 2500.00"
              required
            />

            <label className="text-sm font-bold text-gray-700">
              Vencimento
            </label>

            <input
              type="date"
              value={vencimento}
              onChange={(e) => setVencimento(e.target.value)}
              className="mb-4 mt-2 w-full rounded-xl border border-gray-200 bg-[#F5F7FA] px-4 py-3 text-sm outline-none transition focus:border-[#172E49]"
              required
            />

            <label className="text-sm font-bold text-gray-700">
              Pagamento
            </label>

            <input
              type="date"
              value={pagamento}
              onChange={(e) => setPagamento(e.target.value)}
              className="mb-4 mt-2 w-full rounded-xl border border-gray-200 bg-[#F5F7FA] px-4 py-3 text-sm outline-none transition focus:border-[#172E49]"
            />

            <label className="text-sm font-bold text-gray-700">Status</label>

            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="mb-6 mt-2 w-full rounded-xl border border-gray-200 bg-[#F5F7FA] px-4 py-3 text-sm outline-none transition focus:border-[#172E49]"
            >
              <option value="RECEBIDO">Recebido</option>
              <option value="A_RECEBER">A receber</option>
              <option value="ATRASADO">Atrasado</option>
              <option value="CANCELADO">Cancelado</option>
            </select>

            <button
              type="submit"
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#172E49] py-3 font-semibold text-white transition hover:bg-[#1F3F63]"
            >
              <Receipt size={18} />
              {editando ? "Atualizar lançamento" : "Salvar lançamento"}
            </button>
          </form>
        )}
      </main>
    </>
  );
}