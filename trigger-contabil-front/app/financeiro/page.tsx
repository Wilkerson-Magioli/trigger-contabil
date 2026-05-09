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
  total: number;
};

const resumoInicial: Resumo = {
  recebido: 0,
  aReceber: 0,
  atrasado: 0,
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
  if (status === "RECEBIDO") return "text-green-600";
  if (status === "A_RECEBER") return "text-yellow-600";
  if (status === "ATRASADO") return "text-red-600";
  return "text-gray-500";
}

export default function FinanceiroPage() {
  const [registros, setRegistros] = useState<Financeiro[]>([]);
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [resumo, setResumo] = useState<Resumo>(resumoInicial);
  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [editando, setEditando] = useState<Financeiro | null>(null);
  const [mensagem, setMensagem] = useState("");

  const [descricao, setDescricao] = useState("");
  const [documento, setDocumento] = useState("");
  const [valor, setValor] = useState("");
  const [vencimento, setVencimento] = useState("");
  const [pagamento, setPagamento] = useState("");
  const [status, setStatus] = useState("A_RECEBER");
  const [clienteId, setClienteId] = useState("");

  async function carregarDados() {
    try {
      const [listaFinanceiro, resumoApi, listaClientes] = await Promise.all([
        apiFetch("/financeiro"),
        apiFetch("/financeiro/resumo"),
        apiFetch("/clientes"),
      ]);

      setRegistros(Array.isArray(listaFinanceiro) ? listaFinanceiro : []);

      setResumo({
        recebido: resumoApi?.recebido || 0,
        aReceber: resumoApi?.aReceber || 0,
        atrasado: resumoApi?.atrasado || 0,
        total: resumoApi?.total || 0,
      });

      setClientes(Array.isArray(listaClientes) ? listaClientes : []);
    } catch (error) {
      console.error(error);
      setMensagem("Erro ao carregar dados financeiros.");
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
    setMensagem("");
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
    setMensagem("");
    setMostrarFormulario(true);
  }

  async function salvarFinanceiro(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!clienteId || !descricao || !valor || !vencimento) {
      setMensagem("Preencha cliente, descrição, valor e vencimento.");
      return;
    }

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

        setMensagem("Registro financeiro atualizado com sucesso.");
      } else {
        await apiFetch("/financeiro", {
          method: "POST",
          body: JSON.stringify(body),
        });

        setMensagem("Registro financeiro criado com sucesso.");
      }

      setMostrarFormulario(false);
      limparFormulario();
      await carregarDados();
    } catch (error) {
      console.error(error);
      setMensagem(
        editando
          ? "Erro ao atualizar registro financeiro."
          : "Erro ao criar registro financeiro."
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

      setMensagem("Registro financeiro excluído com sucesso.");
      await carregarDados();
    } catch (error) {
      console.error(error);
      setMensagem("Erro ao excluir registro financeiro.");
    }
  }

  const cards = [
    {
      titulo: "Recebido",
      valor: formatarMoeda(resumo.recebido),
      cor: "text-green-600",
    },
    {
      titulo: "A receber",
      valor: formatarMoeda(resumo.aReceber),
      cor: "text-yellow-600",
    },
    {
      titulo: "Atrasado",
      valor: formatarMoeda(resumo.atrasado),
      cor: "text-red-600",
    },
    {
      titulo: "Total",
      valor: formatarMoeda(resumo.total),
      cor: "text-[#172E49]",
    },
  ];

  const dadosGrafico = [
    { nome: "Recebido", valor: resumo.recebido, cor: "#22C55E" },
    { nome: "A receber", valor: resumo.aReceber, cor: "#EAB308" },
    { nome: "Atrasado", valor: resumo.atrasado, cor: "#EF4444" },
    { nome: "Total", valor: resumo.total, cor: "#172E49" },
  ];

  return (
    <>
      <Sidebar />

      <main className="ml-[260px] min-h-screen bg-white p-12">
        <Header title="Financeiro" subtitle="Controle financeiro do escritório" />

        {mensagem && (
          <div className="mb-5 rounded-md bg-[#F5F7FA] p-3 text-sm font-semibold text-[#172E49]">
            {mensagem}
          </div>
        )}

        {!mostrarFormulario ? (
          <>
            <section className="mx-auto mb-8 grid max-w-[850px] grid-cols-4 gap-8">
              {cards.map((card) => (
                <div
                  key={card.titulo}
                  className="rounded-lg border border-gray-200 bg-white p-5 text-center shadow-sm"
                >
                  <p className={`font-bold ${card.cor}`}>{card.titulo}</p>
                  <strong className="block text-lg">{card.valor}</strong>
                </div>
              ))}
            </section>

            <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
              <div className="mb-4 flex items-center justify-between border-b pb-4">
                <h2 className="text-lg font-bold">Lançamentos financeiros</h2>

                <button
                  type="button"
                  onClick={abrirNovo}
                  className="rounded-md bg-[#172E49] px-5 py-2 text-sm font-semibold text-white hover:bg-[#1F3F63]"
                >
                  + Novo lançamento
                </button>
              </div>

              <table className="w-full text-center text-sm">
                <thead>
                  <tr className="text-gray-600">
                    <th className="py-4">Cliente</th>
                    <th>Descrição</th>
                    <th>Documento</th>
                    <th>Status</th>
                    <th>Vencimento</th>
                    <th>Valor</th>
                    <th>Ações</th>
                  </tr>
                </thead>

                <tbody>
                  {registros.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-8 text-gray-500">
                        Nenhum lançamento financeiro cadastrado.
                      </td>
                    </tr>
                  ) : (
                    registros.map((item) => (
                      <tr key={item.id} className="bg-gray-50 font-semibold">
                        <td className="border-b-8 border-white py-4">
                          {nomeCliente(item.cliente, item.clienteId)}
                        </td>

                        <td className="border-b-8 border-white">
                          {item.descricao}
                        </td>

                        <td className="border-b-8 border-white">
                          {item.documento || "-"}
                        </td>

                        <td
                          className={`border-b-8 border-white ${corStatus(
                            item.status
                          )}`}
                        >
                          {textoStatus(item.status)}
                        </td>

                        <td className="border-b-8 border-white">
                          {formatarData(item.vencimento)}
                        </td>

                        <td className="border-b-8 border-white text-[#172E49]">
                          {formatarMoeda(Number(item.valor))}
                        </td>

                        <td className="border-b-8 border-white">
                          <div className="flex justify-center gap-4">
                            <button
                              type="button"
                              onClick={() => abrirEditar(item)}
                              className="font-semibold text-[#172E49] hover:underline"
                            >
                              Editar
                            </button>

                            <button
                              type="button"
                              onClick={() => excluirFinanceiro(item.id)}
                              className="font-semibold text-red-600 hover:underline"
                            >
                              Excluir
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </section>

            <section className="mx-auto mt-8 max-w-[720px] rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
              <h2 className="mb-5 text-center text-lg font-bold">
                Resumo Financeiro
              </h2>

              <div className="h-[280px]">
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
            className="mx-auto max-w-[760px] rounded-xl border border-gray-200 bg-white p-6 shadow-sm"
          >
            <div className="mb-6 flex items-center justify-between border-b pb-4">
              <h2 className="text-lg font-bold">
                {editando ? "Editar lançamento" : "Novo lançamento"}
              </h2>

              <button
                type="button"
                onClick={() => {
                  setMostrarFormulario(false);
                  limparFormulario();
                  setMensagem("");
                }}
                className="rounded-md border border-[#172E49] px-5 py-2 text-sm font-semibold text-[#172E49] hover:bg-[#F5F7FA]"
              >
                Voltar
              </button>
            </div>

            <label className="text-sm font-bold">Cliente</label>
            <select
              value={clienteId}
              onChange={(e) => setClienteId(e.target.value)}
              className="mb-4 mt-2 w-full rounded-md border border-gray-300 px-4 py-3 outline-none focus:border-[#172E49]"
              required
            >
              <option value="">Selecione o cliente</option>

              {clientes.map((cliente) => (
                <option key={cliente.id} value={cliente.id}>
                  {nomeCliente(cliente)}
                </option>
              ))}
            </select>

            <label className="text-sm font-bold">Descrição</label>
            <input
              value={descricao}
              onChange={(e) => setDescricao(e.target.value)}
              className="mb-4 mt-2 w-full rounded-md border border-gray-300 px-4 py-3 outline-none focus:border-[#172E49]"
              placeholder="Ex: Honorários contábeis"
              required
            />

            <label className="text-sm font-bold">Documento</label>
            <input
              value={documento}
              onChange={(e) => setDocumento(e.target.value)}
              className="mb-4 mt-2 w-full rounded-md border border-gray-300 px-4 py-3 outline-none focus:border-[#172E49]"
              placeholder="Ex: NF 001"
            />

            <label className="text-sm font-bold">Valor</label>
            <input
              value={valor}
              onChange={(e) => setValor(e.target.value)}
              className="mb-4 mt-2 w-full rounded-md border border-gray-300 px-4 py-3 outline-none focus:border-[#172E49]"
              placeholder="Ex: 2500.00"
              required
            />

            <label className="text-sm font-bold">Vencimento</label>
            <input
              type="date"
              value={vencimento}
              onChange={(e) => setVencimento(e.target.value)}
              className="mb-4 mt-2 w-full rounded-md border border-gray-300 px-4 py-3 outline-none focus:border-[#172E49]"
              required
            />

            <label className="text-sm font-bold">Pagamento</label>
            <input
              type="date"
              value={pagamento}
              onChange={(e) => setPagamento(e.target.value)}
              className="mb-4 mt-2 w-full rounded-md border border-gray-300 px-4 py-3 outline-none focus:border-[#172E49]"
            />

            <label className="text-sm font-bold">Status</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="mb-5 mt-2 w-full rounded-md border border-gray-300 px-4 py-3 outline-none focus:border-[#172E49]"
            >
              <option value="RECEBIDO">Recebido</option>
              <option value="A_RECEBER">A receber</option>
              <option value="ATRASADO">Atrasado</option>
              <option value="CANCELADO">Cancelado</option>
            </select>

            <button
              type="submit"
              className="w-full rounded-md bg-[#172E49] py-3 font-semibold text-white hover:bg-[#1F3F63]"
            >
              {editando ? "Atualizar lançamento" : "Salvar lançamento"}
            </button>
          </form>
        )}
      </main>
    </>
  );
}