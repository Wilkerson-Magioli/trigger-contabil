"use client";

import { useEffect, useState } from "react";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";

import { Sidebar } from "../../components/Sidebar";
import { Header } from "../../components/Header";
import { apiFetch } from "../../services/api";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000";

type Cliente = {
  id: number;
  nome?: string;
  razaoSocial?: string;
  nomeFantasia?: string;
};

type Documento = {
  id: number;
  nome: string;
  caminho?: string | null;
  arquivo?: string | null;
  tipo?: string | null;
  status: string;
  vencimento?: string | null;
  clienteId: number;
  cliente?: Cliente | null;
};

export default function DocumentosPage() {
  const [documentos, setDocumentos] = useState<Documento[]>([]);
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [mostrarFormulario, setMostrarFormulario] =
    useState(false);

  const [editando, setEditando] =
    useState<Documento | null>(null);

  const [nome, setNome] = useState("");
  const [clienteId, setClienteId] = useState("");
  const [tipo, setTipo] = useState(
    "ENVIADO_PARA_CLIENTE"
  );

  const [status, setStatus] =
    useState("PENDENTE");

  const [vencimento, setVencimento] =
    useState("");

  const [arquivo, setArquivo] =
    useState<File | null>(null);

  const [mensagem, setMensagem] =
    useState("");

  async function carregarDados() {
    try {
      const docs = await apiFetch("/documentos");

      setDocumentos(
        Array.isArray(docs) ? docs : []
      );
    } catch (error) {
      console.error(error);

      setDocumentos([]);

      setMensagem(
        "Erro ao carregar documentos."
      );
    }

    try {
      const listaClientes =
        await apiFetch("/clientes");

      setClientes(
        Array.isArray(listaClientes)
          ? listaClientes
          : []
      );
    } catch (error) {
      console.error(error);

      setClientes([]);
    }
  }

  useEffect(() => {
    carregarDados();
  }, []);

  function contarPorStatus(
    statusAlvo: string
  ) {
    return documentos.filter(
      (doc) =>
        String(doc.status).toUpperCase() ===
        statusAlvo
    ).length;
  }

  function contarPorTipo(tipoAlvo: string) {
    return documentos.filter(
      (doc) =>
        String(
          doc.tipo || "INTERNO"
        ).toUpperCase() === tipoAlvo
    ).length;
  }

  const dadosStatus = [
    {
      nome: "Pendente",
      valor: contarPorStatus("PENDENTE"),
      cor: "#EAB308",
    },

    {
      nome: "Enviado",
      valor: contarPorStatus("ENVIADO"),
      cor: "#172E49",
    },

    {
      nome: "Atrasado",
      valor: contarPorStatus("ATRASADO"),
      cor: "#DC2626",
    },

    {
      nome: "Analisado",
      valor: contarPorStatus("ANALISADO"),
      cor: "#7C3AED",
    },

    {
      nome: "Aprovado",
      valor: contarPorStatus("APROVADO"),
      cor: "#16A34A",
    },

    {
      nome: "Recusado",
      valor: contarPorStatus("RECUSADO"),
      cor: "#991B1B",
    },
  ].filter((item) => item.valor > 0);

  const dadosTipo = [
    {
      nome: "Para cliente",
      valor: contarPorTipo(
        "ENVIADO_PARA_CLIENTE"
      ),
      cor: "#172E49",
    },

    {
      nome: "Pelo cliente",
      valor: contarPorTipo(
        "ENVIADO_PELO_CLIENTE"
      ),
      cor: "#1F3F63",
    },

    {
      nome: "Interno",
      valor: contarPorTipo("INTERNO"),
      cor: "#6B7280",
    },
  ];

  function nomeCliente(
    cliente?: Cliente | null,
    clienteId?: number
  ) {
    return (
      cliente?.nome ||
      cliente?.razaoSocial ||
      cliente?.nomeFantasia ||
      `Cliente ${clienteId || ""}`
    );
  }

  function abrirNovoDocumento() {
    setEditando(null);

    setNome("");
    setClienteId("");

    setTipo(
      "ENVIADO_PARA_CLIENTE"
    );

    setStatus("PENDENTE");

    setVencimento("");

    setArquivo(null);

    setMensagem("");

    setMostrarFormulario(true);
  }

  function abrirEditar(
    documento: Documento
  ) {
    setEditando(documento);

    setNome(documento.nome || "");

    setClienteId(
      String(documento.clienteId || "")
    );

    setTipo(
      documento.tipo ||
        "ENVIADO_PARA_CLIENTE"
    );

    setStatus(
      documento.status || "PENDENTE"
    );

    setVencimento(
      documento.vencimento
        ? documento.vencimento.substring(
            0,
            10
          )
        : ""
    );

    setArquivo(null);

    setMensagem("");

    setMostrarFormulario(true);
  }

  async function salvarDocumento(
    e: React.FormEvent<HTMLFormElement>
  ) {
    e.preventDefault();

    try {
      if (editando && !arquivo) {
        await apiFetch(
          `/documentos/${editando.id}`,
          {
            method: "PUT",

            body: JSON.stringify({
              nome,
              clienteId:
                Number(clienteId),
              tipo,
              status,
              vencimento:
                vencimento ||
                undefined,
            }),
          }
        );
      } else {
        const token =
          localStorage.getItem(
            "token"
          );

        const formData =
          new FormData();

        formData.append(
          "nome",
          nome
        );

        formData.append(
          "clienteId",
          clienteId
        );

        formData.append(
          "tipo",
          tipo
        );

        formData.append(
          "status",
          status
        );

        if (vencimento) {
          formData.append(
            "vencimento",
            vencimento
          );
        }

        if (arquivo) {
          formData.append(
            "arquivo",
            arquivo
          );
        }

        const endpoint = editando
          ? `${API_URL}/documentos/${editando.id}`
          : `${API_URL}/documentos`;

        const response =
          await fetch(endpoint, {
            method: editando
              ? "PUT"
              : "POST",

            headers: {
              ...(token
                ? {
                    Authorization: `Bearer ${token}`,
                  }
                : {}),
            },

            body: formData,
          });

        const data =
          await response
            .json()
            .catch(() => null);

        if (!response.ok) {
          throw new Error(
            data?.erro ||
              "Erro ao salvar documento."
          );
        }
      }

      setMensagem(
        editando
          ? "Documento atualizado com sucesso."
          : "Documento enviado com sucesso."
      );

      setMostrarFormulario(false);

      setEditando(null);

      setNome("");

      setClienteId("");

      setTipo(
        "ENVIADO_PARA_CLIENTE"
      );

      setStatus("PENDENTE");

      setVencimento("");

      setArquivo(null);

      await carregarDados();
    } catch (error) {
      console.error(error);

      setMensagem(
        editando
          ? "Erro ao atualizar documento."
          : "Erro ao enviar documento."
      );
    }
  }

  async function excluirDocumento(
    id: number
  ) {
    const confirmou =
      window.confirm(
        "Deseja excluir este documento?"
      );

    if (!confirmou) return;

    try {
      await apiFetch(
        `/documentos/${id}`,
        {
          method: "DELETE",
        }
      );

      setMensagem(
        "Documento excluído com sucesso."
      );

      await carregarDados();
    } catch (error) {
      console.error(error);

      setMensagem(
        "Erro ao excluir documento."
      );
    }
  }

  function statusClasse(
    statusDocumento: string
  ) {
    const s =
      statusDocumento.toUpperCase();

    if (s === "PENDENTE")
      return "text-yellow-600";

    if (s === "ENVIADO")
      return "text-blue-600";

    if (s === "ATRASADO")
      return "text-red-600";

    if (s === "ANALISADO")
      return "text-purple-600";

    if (s === "APROVADO")
      return "text-green-700";

    if (s === "RECUSADO")
      return "text-red-700";

    return "text-[#172E49]";
  }

  function formatarStatus(
    statusDocumento: string
  ) {
    return statusDocumento
      .replaceAll("_", " ")
      .toLowerCase()
      .replace(
        /\b\w/g,
        (letra) =>
          letra.toUpperCase()
      );
  }

  function formatarData(
    data?: string | null
  ) {
    if (!data) return "-";

    return data
      .substring(0, 10)
      .split("-")
      .reverse()
      .join("/");
  }

  function linkArquivo(
    documento: Documento
  ) {
    const caminho =
      documento.caminho ||
      documento.arquivo ||
      "";

    if (!caminho) return "#";

    const arquivoFinal = caminho
      .replace("uploads\\", "")
      .replace("uploads/", "");

    return `${API_URL}/uploads/${arquivoFinal}`;
  }

  return (
    <>
      <Sidebar />

      <main className="ml-[260px] min-h-screen bg-white p-12">
        <Header
          title="Documentos"
          subtitle="Gestão de documentos dos clientes"
        />

        {mensagem && (
          <div className="mb-5 rounded-md bg-[#F5F7FA] p-3 text-sm font-semibold text-[#172E49]">
            {mensagem}
          </div>
        )}

        {!mostrarFormulario ? (
          <>
            <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
              <div className="mb-4 flex items-center justify-between border-b pb-4">
                <h2 className="text-lg font-bold">
                  Lista de documentos
                </h2>

                <button
                  type="button"
                  onClick={
                    abrirNovoDocumento
                  }
                  className="rounded-md bg-[#172E49] px-5 py-2 text-sm font-semibold text-white hover:bg-[#1F3F63]"
                >
                  + Novo documento
                </button>
              </div>

              <table className="w-full text-center text-sm">
                <thead>
                  <tr className="text-gray-600">
                    <th className="py-4">
                      Cliente
                    </th>

                    <th>Documento</th>

                    <th>Status</th>

                    <th>Vencimento</th>

                    <th>Ações</th>
                  </tr>
                </thead>

                <tbody>
                  {documentos.length ===
                  0 ? (
                    <tr>
                      <td
                        colSpan={5}
                        className="py-8 text-center text-gray-500"
                      >
                        Nenhum documento
                        cadastrado.
                      </td>
                    </tr>
                  ) : (
                    documentos.map(
                      (doc) => (
                        <tr
                          key={doc.id}
                          className="bg-gray-50 font-semibold"
                        >
                          <td className="border-b-8 border-white py-4">
                            {nomeCliente(
                              doc.cliente,
                              doc.clienteId
                            )}
                          </td>

                          <td className="border-b-8 border-white">
                            {doc.nome}
                          </td>

                          <td
                            className={`border-b-8 border-white ${statusClasse(
                              doc.status
                            )}`}
                          >
                            {formatarStatus(
                              doc.status
                            )}
                          </td>

                          <td className="border-b-8 border-white">
                            {formatarData(
                              doc.vencimento
                            )}
                          </td>

                          <td className="border-b-8 border-white">
                            <div className="flex justify-center gap-4">
                              <button
                                type="button"
                                onClick={() =>
                                  abrirEditar(
                                    doc
                                  )
                                }
                                className="font-semibold text-[#172E49] hover:underline"
                              >
                                Editar
                              </button>

                              <button
                                type="button"
                                onClick={() =>
                                  excluirDocumento(
                                    doc.id
                                  )
                                }
                                className="font-semibold text-red-600 hover:underline"
                              >
                                Excluir
                              </button>

                              <a
                                href={linkArquivo(
                                  doc
                                )}
                                target="_blank"
                                rel="noreferrer"
                                className="font-semibold text-green-700 hover:underline"
                              >
                                Abrir
                              </a>
                            </div>
                          </td>
                        </tr>
                      )
                    )
                  )}
                </tbody>
              </table>
            </section>

            <section className="mt-8 grid grid-cols-2 gap-6">
              <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
                <h2 className="mb-2 text-lg font-bold text-[#172E49]">
                  Documentos por status
                </h2>

                <p className="mb-4 text-sm text-gray-500">
                  Distribuição dos
                  documentos cadastrados
                  no sistema.
                </p>

                <div className="h-[300px]">
                  {dadosStatus.length ===
                  0 ? (
                    <div className="flex h-full items-center justify-center text-sm text-gray-500">
                      Nenhum dado
                      disponível para o
                      gráfico.
                    </div>
                  ) : (
                    <ResponsiveContainer
                      width="100%"
                      height="100%"
                    >
                      <PieChart>
                        <Pie
                          data={
                            dadosStatus
                          }
                          dataKey="valor"
                          nameKey="nome"
                          cx="50%"
                          cy="50%"
                          outerRadius={
                            95
                          }
                          label={(
                            item
                          ) =>
                            `${item.nome}: ${item.valor}`
                          }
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
                        </Pie>

                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  )}
                </div>
              </div>

              <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
                <h2 className="mb-2 text-lg font-bold text-[#172E49]">
                  Documentos por tipo
                </h2>

                <p className="mb-4 text-sm text-gray-500">
                  Comparativo entre
                  documentos internos,
                  enviados e recebidos.
                </p>

                <div className="h-[300px]">
                  <ResponsiveContainer
                    width="100%"
                    height="100%"
                  >
                    <BarChart
                      data={dadosTipo}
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
                        {dadosTipo.map(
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
              </div>
            </section>
          </>
        ) : (
          <form
            onSubmit={
              salvarDocumento
            }
            className="mx-auto max-w-[760px] rounded-xl border border-gray-200 bg-white p-6 shadow-sm"
          >
            <div className="mb-6 flex items-center justify-between border-b pb-4">
              <h2 className="text-lg font-bold">
                {editando
                  ? "Editar documento"
                  : "Novo documento"}
              </h2>

              <button
                type="button"
                onClick={() => {
                  setMostrarFormulario(
                    false
                  );

                  setEditando(
                    null
                  );

                  setMensagem("");
                }}
                className="rounded-md border border-[#172E49] px-5 py-2 text-sm font-semibold text-[#172E49]"
              >
                Voltar
              </button>
            </div>

            <label className="text-sm font-bold">
              Cliente
            </label>

            <select
              value={clienteId}
              onChange={(e) =>
                setClienteId(
                  e.target.value
                )
              }
              className="mb-4 mt-2 w-full rounded-md border border-gray-300 px-4 py-3 outline-none"
              required
            >
              <option value="">
                Selecione o cliente
              </option>

              {clientes.map(
                (cliente) => (
                  <option
                    key={
                      cliente.id
                    }
                    value={
                      cliente.id
                    }
                  >
                    {nomeCliente(
                      cliente
                    )}
                  </option>
                )
              )}
            </select>

            <label className="text-sm font-bold">
              Nome do documento
            </label>

            <input
              value={nome}
              onChange={(e) =>
                setNome(
                  e.target.value
                )
              }
              className="mb-4 mt-2 w-full rounded-md border border-gray-300 px-4 py-3 outline-none"
              required
            />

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
              className="mb-4 mt-2 w-full rounded-md border border-gray-300 px-4 py-3 outline-none"
            >
              <option value="ENVIADO_PARA_CLIENTE">
                Enviado para cliente
              </option>

              <option value="ENVIADO_PELO_CLIENTE">
                Enviado pelo cliente
              </option>

              <option value="INTERNO">
                Interno
              </option>
            </select>

            <label className="text-sm font-bold">
              Status
            </label>

            <select
              value={status}
              onChange={(e) =>
                setStatus(
                  e.target.value
                )
              }
              className="mb-4 mt-2 w-full rounded-md border border-gray-300 px-4 py-3 outline-none"
            >
              <option value="PENDENTE">
                Pendente
              </option>

              <option value="ENVIADO">
                Enviado
              </option>

              <option value="ATRASADO">
                Atrasado
              </option>

              <option value="ANALISADO">
                Analisado
              </option>

              <option value="APROVADO">
                Aprovado
              </option>

              <option value="RECUSADO">
                Recusado
              </option>
            </select>

            <label className="text-sm font-bold">
              Vencimento
            </label>

            <input
              type="date"
              value={vencimento}
              onChange={(e) =>
                setVencimento(
                  e.target.value
                )
              }
              className="mb-4 mt-2 w-full rounded-md border border-gray-300 px-4 py-3 outline-none"
            />

            <label className="text-sm font-bold">
              Arquivo
            </label>

            <input
              type="file"
              onChange={(e) =>
                setArquivo(
                  e.target
                    .files?.[0] ||
                    null
                )
              }
              className="mb-5 mt-2 w-full rounded-md border border-dashed border-gray-300 px-4 py-6 outline-none"
            />

            <button
              type="submit"
              className="w-full rounded-md bg-[#172E49] py-3 font-semibold text-white hover:bg-[#1F3F63]"
            >
              {editando
                ? "Atualizar documento"
                : "Enviar documento"}
            </button>
          </form>
        )}
      </main>
    </>
  );
}