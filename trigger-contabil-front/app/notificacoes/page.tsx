"use client";

import { useEffect, useState } from "react";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Cell,
} from "recharts";

import {
  Bell,
  BellRing,
  CheckCircle2,
  Eye,
  FileText,
  Mail,
  Plus,
  Search,
  Send,
  Trash2,
  TriangleAlert,
  Wallet,
  X,
} from "lucide-react";

import { toast } from "sonner";

import { Sidebar } from "../../components/Sidebar";
import { Header } from "../../components/Header";
import { apiFetch } from "../../services/api";
import { useAuth } from "../../hooks/useAuth";
import { AuthLoading } from "../../components/AuthLoading";

type Notificacao = {
  id: number;
  tipo: string;
  mensagem: string;
  emailDestino?: string | null;
  enviadaEmail?: boolean;
  lida: boolean;
  criadoEm: string;
};

function corStatus(lida: boolean) {
  return lida
    ? "bg-green-100 text-green-700"
    : "bg-yellow-100 text-yellow-700";
}

function formatarData(data?: string) {
  if (!data) return "-";

  return new Date(data).toLocaleDateString("pt-BR");
}

function formatarTipo(tipo?: string) {
  const t = String(tipo || "").toUpperCase();

  if (t === "DOCUMENTO") return "Documento";
  if (t === "FINANCEIRO") return "Financeiro";
  if (t === "PRAZO") return "Prazo";
  if (t === "TAREFA") return "Tarefa";

  return "Sistema";
}

function iconeTipo(tipo?: string) {
  const t = String(tipo || "").toUpperCase();

  if (t === "DOCUMENTO") {
    return <FileText size={16} />;
  }

  if (t === "FINANCEIRO") {
    return <Wallet size={16} />;
  }

  if (t === "PRAZO") {
    return <TriangleAlert size={16} />;
  }

  return <Bell size={16} />;
}

function corTipo(tipo?: string) {
  const t = String(tipo || "").toUpperCase();

  if (t === "DOCUMENTO") {
    return "bg-blue-100 text-blue-700";
  }

  if (t === "FINANCEIRO") {
    return "bg-green-100 text-green-700";
  }

  if (t === "PRAZO") {
    return "bg-yellow-100 text-yellow-700";
  }

  if (t === "TAREFA") {
    return "bg-purple-100 text-purple-700";
  }

  return "bg-[#172E49]/10 text-[#172E49]";
}

export default function NotificacoesPage() {
  const { carregandoAuth } = useAuth({
    perfilPermitido: "FUNCIONARIO",
  });

  const [notificacoes, setNotificacoes] = useState<Notificacao[]>([]);
  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [carregando, setCarregando] = useState(true);
  const [busca, setBusca] = useState("");

  const [tipo, setTipo] = useState("Sistema");
  const [mensagem, setMensagem] = useState("");
  const [emailDestino, setEmailDestino] = useState("");

  async function carregarNotificacoes() {
    try {
      setCarregando(true);

      const data = await apiFetch("/notificacoes");

      setNotificacoes(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error(error);

      toast.error("Erro ao carregar notificações.");

      setNotificacoes([]);
    } finally {
      setCarregando(false);
    }
  }

  useEffect(() => {
    if (carregandoAuth) return;

    carregarNotificacoes();

    const intervalo = setInterval(() => {
      carregarNotificacoes();
    }, 10000);

    return () => clearInterval(intervalo);
  }, [carregandoAuth]);

  function limparFormulario() {
    setTipo("Sistema");
    setMensagem("");
    setEmailDestino("");
  }

  function abrirFormulario() {
    limparFormulario();
    setMostrarFormulario(true);
  }

  function fecharFormulario() {
    setMostrarFormulario(false);
    limparFormulario();
  }

  async function criarNovaNotificacao(
    e: React.FormEvent<HTMLFormElement>
  ) {
    e.preventDefault();

    if (!tipo || !mensagem) {
      toast.warning(
        "Informe o tipo e a mensagem da notificação."
      );

      return;
    }

    const toastId = toast.loading(
      "Criando notificação..."
    );

    try {
      await apiFetch("/notificacoes", {
        method: "POST",
        body: JSON.stringify({
          tipo,
          mensagem,
          emailDestino: emailDestino || undefined,
        }),
      });

      toast.success(
        "Notificação criada com sucesso.",
        {
          id: toastId,
        }
      );

      setMostrarFormulario(false);

      limparFormulario();

      await carregarNotificacoes();
    } catch (error) {
      console.error(error);

      toast.error(
        "Erro ao criar notificação.",
        {
          id: toastId,
        }
      );
    }
  }

  async function marcarLida(id: number) {
    try {
      await apiFetch(`/notificacoes/${id}/lida`, {
        method: "PATCH",
      });

      toast.success(
        "Notificação marcada como lida."
      );

      await carregarNotificacoes();
    } catch (error) {
      console.error(error);

      toast.error(
        "Erro ao marcar notificação como lida."
      );
    }
  }

  async function excluirNotificacao(id: number) {
    const confirmou = window.confirm(
      "Deseja excluir esta notificação?"
    );

    if (!confirmou) return;

    try {
      await apiFetch(`/notificacoes/${id}`, {
        method: "DELETE",
      });

      toast.success(
        "Notificação excluída com sucesso."
      );

      await carregarNotificacoes();
    } catch (error) {
      console.error(error);

      toast.error(
        "Erro ao excluir notificação."
      );
    }
  }

  if (carregandoAuth) {
    return <AuthLoading />;
  }

  const totalLidas = notificacoes.filter(
    (item) => item.lida
  ).length;

  const totalNaoLidas =
    notificacoes.length - totalLidas;

  const totalEmail = notificacoes.filter(
    (item) => item.enviadaEmail
  ).length;

  const totalDocumentos = notificacoes.filter(
    (item) =>
      String(item.tipo).toUpperCase() ===
      "DOCUMENTO"
  ).length;

  const dadosStatus = [
    {
      nome: "Lidas",
      valor: totalLidas,
      cor: "#16A34A",
    },
    {
      nome: "Não lidas",
      valor: totalNaoLidas,
      cor: "#EAB308",
    },
  ];

  const notificacoesFiltradas =
    notificacoes.filter((item) => {
      const termo = busca.toLowerCase();

      return (
        item.tipo.toLowerCase().includes(termo) ||
        item.mensagem
          .toLowerCase()
          .includes(termo) ||
        String(item.emailDestino || "")
          .toLowerCase()
          .includes(termo) ||
        (item.lida
          ? "lida"
          : "não lida"
        )
          .toLowerCase()
          .includes(termo)
      );
    });

  return (
    <>
      <Sidebar />

      <main className="ml-[260px] min-h-screen bg-[#F5F7FA] p-8 xl:p-12">
        <Header
          title="Notificações"
          subtitle="Central automática de notificações do sistema"
        />

        <section className="mb-8 grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-5">
          <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-gray-500">
                  Total
                </p>

                <h3 className="mt-2 text-3xl font-bold text-[#172E49]">
                  {notificacoes.length}
                </h3>
              </div>

              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#172E49]/10 text-[#172E49]">
                <Bell size={24} />
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-yellow-100 bg-yellow-50 p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-yellow-700">
                  Não lidas
                </p>

                <h3 className="mt-2 text-3xl font-bold text-yellow-700">
                  {totalNaoLidas}
                </h3>
              </div>

              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-yellow-700 shadow-sm">
                <BellRing size={24} />
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-green-100 bg-green-50 p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-green-700">
                  Lidas
                </p>

                <h3 className="mt-2 text-3xl font-bold text-green-700">
                  {totalLidas}
                </h3>
              </div>

              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-green-700 shadow-sm">
                <CheckCircle2 size={24} />
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-blue-100 bg-blue-50 p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-blue-700">
                  Documentos
                </p>

                <h3 className="mt-2 text-3xl font-bold text-blue-700">
                  {totalDocumentos}
                </h3>
              </div>

              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-blue-700 shadow-sm">
                <FileText size={24} />
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-[#172E49]/10 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-[#172E49]">
                  E-mails enviados
                </p>

                <h3 className="mt-2 text-3xl font-bold text-[#172E49]">
                  {totalEmail}
                </h3>
              </div>

              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#172E49]/10 text-[#172E49]">
                <Mail size={24} />
              </div>
            </div>
          </div>
        </section>

        {!mostrarFormulario ? (
          <>
            <section className="rounded-3xl border border-gray-100 bg-white p-6 shadow-sm">
              <div className="mb-6 flex flex-col gap-4 border-b border-gray-100 pb-5 xl:flex-row xl:items-center xl:justify-between">
                <div>
                  <h2 className="text-xl font-bold text-[#172E49]">
                    Central de notificações
                  </h2>

                  <p className="mt-1 text-sm text-gray-500">
                    Documentos, comunicados,
                    exportações e ações do sistema.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={abrirFormulario}
                  className="flex items-center justify-center gap-2 rounded-xl bg-[#172E49] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#1F3F63]"
                >
                  <Plus size={18} />
                  Nova notificação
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
                    onChange={(e) =>
                      setBusca(e.target.value)
                    }
                    placeholder="Buscar notificações..."
                    className="h-11 w-full rounded-xl border border-gray-200 bg-[#F5F7FA] pl-10 pr-4 text-sm outline-none transition focus:border-[#172E49]"
                  />
                </div>

                <span className="rounded-full bg-[#172E49]/10 px-4 py-2 text-xs font-bold text-[#172E49]">
                  {
                    notificacoesFiltradas.length
                  }{" "}
                  resultado
                  {notificacoesFiltradas.length ===
                  1
                    ? ""
                    : "s"}
                </span>
              </div>

              <div className="overflow-hidden rounded-2xl border border-gray-100">
                <table className="w-full text-left text-sm">
                  <thead className="bg-[#F5F7FA]">
                    <tr className="text-gray-600">
                      <th className="px-5 py-4">
                        Tipo
                      </th>

                      <th className="px-5 py-4">
                        Mensagem
                      </th>

                      <th className="px-5 py-4">
                        E-mail
                      </th>

                      <th className="px-5 py-4">
                        Data
                      </th>

                      <th className="px-5 py-4 text-center">
                        Status
                      </th>

                      <th className="px-5 py-4 text-center">
                        Ações
                      </th>
                    </tr>
                  </thead>

                  <tbody>
                    {carregando ? (
                      <tr>
                        <td
                          colSpan={6}
                          className="px-5 py-10 text-center text-gray-500"
                        >
                          Carregando
                          notificações...
                        </td>
                      </tr>
                    ) : notificacoesFiltradas.length ===
                      0 ? (
                      <tr>
                        <td
                          colSpan={6}
                          className="px-5 py-10 text-center text-gray-500"
                        >
                          Nenhuma
                          notificação
                          encontrada.
                        </td>
                      </tr>
                    ) : (
                      notificacoesFiltradas.map(
                        (item) => (
                          <tr
                            key={item.id}
                            className="border-t border-gray-100 transition hover:bg-[#F5F7FA]"
                          >
                            <td className="px-5 py-4">
                              <div
                                className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-bold ${corTipo(
                                  item.tipo
                                )}`}
                              >
                                {iconeTipo(
                                  item.tipo
                                )}

                                {formatarTipo(
                                  item.tipo
                                )}
                              </div>
                            </td>

                            <td className="max-w-[420px] px-5 py-4 text-gray-600">
                              <span className="line-clamp-2">
                                {
                                  item.mensagem
                                }
                              </span>
                            </td>

                            <td className="px-5 py-4 text-gray-600">
                              {item.emailDestino ||
                                "-"}
                            </td>

                            <td className="px-5 py-4 text-gray-600">
                              {formatarData(
                                item.criadoEm
                              )}
                            </td>

                            <td className="px-5 py-4 text-center">
                              <span
                                className={`rounded-full px-3 py-1 text-xs font-bold ${corStatus(
                                  item.lida
                                )}`}
                              >
                                {item.lida
                                  ? "Lida"
                                  : "Não lida"}
                              </span>
                            </td>

                            <td className="px-5 py-4">
                              <div className="flex justify-center gap-2">
                                {!item.lida && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      marcarLida(
                                        item.id
                                      )
                                    }
                                    className="flex items-center gap-1 rounded-lg bg-[#172E49]/10 px-3 py-2 text-xs font-bold text-[#172E49] transition hover:bg-[#172E49] hover:text-white"
                                  >
                                    <Eye
                                      size={14}
                                    />
                                    Marcar
                                    lida
                                  </button>
                                )}

                                <button
                                  type="button"
                                  onClick={() =>
                                    excluirNotificacao(
                                      item.id
                                    )
                                  }
                                  className="flex items-center gap-1 rounded-lg bg-red-50 px-3 py-2 text-xs font-bold text-red-600 transition hover:bg-red-600 hover:text-white"
                                >
                                  <Trash2
                                    size={14}
                                  />
                                  Excluir
                                </button>
                              </div>
                            </td>
                          </tr>
                        )
                      )
                    )}
                  </tbody>
                </table>
              </div>
            </section>

            <section className="mt-8 rounded-3xl border border-gray-100 bg-white p-6 shadow-sm">
              <h2 className="mb-2 text-lg font-bold text-[#172E49]">
                Lidas x Não lidas
              </h2>

              <p className="mb-4 text-sm text-gray-500">
                Comparativo das
                notificações do sistema.
              </p>

              <div className="h-[320px]">
                <ResponsiveContainer
                  width="100%"
                  height="100%"
                >
                  <BarChart
                    data={dadosStatus}
                  >
                    <CartesianGrid strokeDasharray="3 3" />

                    <XAxis dataKey="nome" />

                    <YAxis allowDecimals={false} />

                    <Tooltip />

                    <Bar
                      dataKey="valor"
                      radius={[8, 8, 0, 0]}
                    >
                      {dadosStatus.map(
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
          </>
        ) : (
          <form
            onSubmit={
              criarNovaNotificacao
            }
            className="mx-auto max-w-[760px] rounded-3xl border border-gray-100 bg-white p-6 shadow-sm"
          >
            <div className="mb-6 flex items-center justify-between border-b border-gray-100 pb-5">
              <div>
                <h2 className="text-xl font-bold text-[#172E49]">
                  Nova notificação
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  Criar notificação
                  manual.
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

            <label className="text-sm font-bold text-gray-700">
              Tipo
            </label>

            <select
              value={tipo}
              onChange={(e) =>
                setTipo(e.target.value)
              }
              className="mb-4 mt-2 w-full rounded-xl border border-gray-200 bg-[#F5F7FA] px-4 py-3 text-sm outline-none transition focus:border-[#172E49]"
            >
              <option value="Sistema">
                Sistema
              </option>

              <option value="Prazo">
                Prazo
              </option>

              <option value="Financeiro">
                Financeiro
              </option>

              <option value="Documento">
                Documento
              </option>

              <option value="Tarefa">
                Tarefa
              </option>
            </select>

            <label className="text-sm font-bold text-gray-700">
              Mensagem
            </label>

            <textarea
              value={mensagem}
              onChange={(e) =>
                setMensagem(
                  e.target.value
                )
              }
              className="mb-4 mt-2 min-h-[120px] w-full rounded-xl border border-gray-200 bg-[#F5F7FA] px-4 py-3 text-sm outline-none transition focus:border-[#172E49]"
              placeholder="Digite a mensagem da notificação"
              required
            />

            <label className="text-sm font-bold text-gray-700">
              E-mail destino opcional
            </label>

            <input
              type="email"
              value={emailDestino}
              onChange={(e) =>
                setEmailDestino(
                  e.target.value
                )
              }
              className="mb-6 mt-2 w-full rounded-xl border border-gray-200 bg-[#F5F7FA] px-4 py-3 text-sm outline-none transition focus:border-[#172E49]"
              placeholder="cliente@email.com"
            />

            <button
              type="submit"
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#172E49] py-3 font-semibold text-white transition hover:bg-[#1F3F63]"
            >
              <Send size={18} />
              Salvar notificação
            </button>
          </form>
        )}
      </main>
    </>
  );
}