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

import { Sidebar } from "../../components/Sidebar";
import { Header } from "../../components/Header";
import { apiFetch } from "../../services/api";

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
  return lida ? "text-green-600" : "text-yellow-600";
}

function formatarData(data?: string) {
  if (!data) return "-";

  return new Date(data).toLocaleDateString("pt-BR");
}

export default function NotificacoesPage() {
  const [notificacoes, setNotificacoes] = useState<Notificacao[]>([]);
  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [mensagemTela, setMensagemTela] = useState("");

  const [tipo, setTipo] = useState("Sistema");
  const [mensagem, setMensagem] = useState("");
  const [emailDestino, setEmailDestino] = useState("");

  async function carregarNotificacoes() {
    try {
      const data = await apiFetch("/notificacoes");

      setNotificacoes(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error(error);

      setMensagemTela("Erro ao carregar notificações.");

      setNotificacoes([]);
    }
  }

  useEffect(() => {
    carregarNotificacoes();
  }, []);

  function limparFormulario() {
    setTipo("Sistema");
    setMensagem("");
    setEmailDestino("");
  }

  async function criarNovaNotificacao(
    e: React.FormEvent<HTMLFormElement>
  ) {
    e.preventDefault();

    if (!tipo || !mensagem) {
      setMensagemTela(
        "Informe o tipo e a mensagem da notificação."
      );

      return;
    }

    try {
      await apiFetch("/notificacoes", {
        method: "POST",

        body: JSON.stringify({
          tipo,
          mensagem,
          emailDestino:
            emailDestino || undefined,
        }),
      });

      setMensagemTela(
        "Notificação criada com sucesso."
      );

      setMostrarFormulario(false);

      limparFormulario();

      await carregarNotificacoes();
    } catch (error) {
      console.error(error);

      setMensagemTela(
        "Erro ao criar notificação."
      );
    }
  }

  async function marcarLida(id: number) {
    try {
      await apiFetch(
        `/notificacoes/${id}/lida`,
        {
          method: "PATCH",
        }
      );

      setMensagemTela(
        "Notificação marcada como lida."
      );

      await carregarNotificacoes();
    } catch (error) {
      console.error(error);

      setMensagemTela(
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

      setMensagemTela(
        "Notificação excluída com sucesso."
      );

      await carregarNotificacoes();
    } catch (error) {
      console.error(error);

      setMensagemTela(
        "Erro ao excluir notificação."
      );
    }
  }

  const totalLidas = notificacoes.filter(
    (item) => item.lida
  ).length;

  const totalNaoLidas =
    notificacoes.length - totalLidas;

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

  return (
    <>
      <Sidebar />

      <main className="ml-[260px] min-h-screen bg-white p-12">
        <Header
          title="Notificações"
          subtitle="Acompanhamento de alertas e avisos do sistema"
        />

        {mensagemTela && (
          <div className="mb-5 rounded-md bg-[#F5F7FA] p-3 text-sm font-semibold text-[#172E49]">
            {mensagemTela}
          </div>
        )}

        {!mostrarFormulario ? (
          <>
            <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
              <div className="mb-4 flex items-center justify-between border-b pb-4">
                <h2 className="text-lg font-bold">
                  Lista de notificações
                </h2>

                <button
                  type="button"
                  onClick={() => {
                    limparFormulario();

                    setMensagemTela("");

                    setMostrarFormulario(
                      true
                    );
                  }}
                  className="rounded-md bg-[#172E49] px-5 py-2 text-sm font-semibold text-white hover:bg-[#1F3F63]"
                >
                  + Nova notificação
                </button>
              </div>

              <table className="w-full text-center text-sm">
                <thead>
                  <tr className="text-gray-600">
                    <th className="py-4">
                      Tipo
                    </th>

                    <th>Mensagem</th>

                    <th>E-mail</th>

                    <th>Data</th>

                    <th>Status</th>

                    <th>Ações</th>
                  </tr>
                </thead>

                <tbody>
                  {notificacoes.length ===
                  0 ? (
                    <tr>
                      <td
                        colSpan={6}
                        className="py-8 text-gray-500"
                      >
                        Nenhuma
                        notificação
                        cadastrada.
                      </td>
                    </tr>
                  ) : (
                    notificacoes.map(
                      (item) => (
                        <tr
                          key={item.id}
                          className="bg-gray-50 font-semibold"
                        >
                          <td className="border-b-8 border-white py-4">
                            {item.tipo}
                          </td>

                          <td className="border-b-8 border-white">
                            {
                              item.mensagem
                            }
                          </td>

                          <td className="border-b-8 border-white">
                            {item.emailDestino ||
                              "-"}
                          </td>

                          <td className="border-b-8 border-white">
                            {formatarData(
                              item.criadoEm
                            )}
                          </td>

                          <td
                            className={`border-b-8 border-white ${corStatus(
                              item.lida
                            )}`}
                          >
                            {item.lida
                              ? "Lida"
                              : "Não lida"}
                          </td>

                          <td className="border-b-8 border-white">
                            <div className="flex justify-center gap-4">
                              {!item.lida && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    marcarLida(
                                      item.id
                                    )
                                  }
                                  className="font-semibold text-[#172E49] hover:underline"
                                >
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
                                className="font-semibold text-red-600 hover:underline"
                              >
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
            </section>

            <section className="mt-8 rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
              <h2 className="mb-2 text-lg font-bold text-[#172E49]">
                Lidas x Não lidas
              </h2>

              <p className="mb-4 text-sm text-gray-500">
                Comparativo de notificações visualizadas.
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
                      radius={[
                        8,
                        8,
                        0,
                        0,
                      ]}
                    >
                      {dadosStatus.map(
                        (
                          item
                        ) => (
                          <Cell
                            key={
                              item.nome
                            }
                            fill={
                              item.cor
                            }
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
            className="mx-auto max-w-[720px] rounded-xl border border-gray-200 bg-white p-6 shadow-sm"
          >
            <div className="mb-6 flex items-center justify-between border-b pb-4">
              <h2 className="text-lg font-bold">
                Nova notificação
              </h2>

              <button
                type="button"
                onClick={() => {
                  setMostrarFormulario(
                    false
                  );

                  limparFormulario();

                  setMensagemTela("");
                }}
                className="rounded-md border border-[#172E49] px-5 py-2 text-sm font-semibold text-[#172E49] hover:bg-[#F5F7FA]"
              >
                Voltar
              </button>
            </div>

            <label className="text-sm font-bold">
              Tipo
            </label>

            <select
              value={tipo}
              onChange={(e) =>
                setTipo(
                  e.target.value
                )
              }
              className="mb-4 mt-2 w-full rounded-md border border-gray-300 px-4 py-3 outline-none focus:border-[#172E49]"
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

              <option value="Cliente">
                Cliente
              </option>
            </select>

            <label className="text-sm font-bold">
              Mensagem
            </label>

            <textarea
              value={mensagem}
              onChange={(e) =>
                setMensagem(
                  e.target.value
                )
              }
              className="mb-4 mt-2 min-h-[120px] w-full rounded-md border border-gray-300 px-4 py-3 outline-none focus:border-[#172E49]"
              placeholder="Digite a mensagem da notificação"
              required
            />

            <label className="text-sm font-bold">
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
              className="mb-5 mt-2 w-full rounded-md border border-gray-300 px-4 py-3 outline-none focus:border-[#172E49]"
              placeholder="cliente@email.com"
            />

            <button
              type="submit"
              className="w-full rounded-md bg-[#172E49] py-3 font-semibold text-white hover:bg-[#1F3F63]"
            >
              Salvar notificação
            </button>
          </form>
        )}
      </main>
    </>
  );
}