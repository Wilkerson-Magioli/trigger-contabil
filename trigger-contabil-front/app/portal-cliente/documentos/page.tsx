"use client";

import { useEffect, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import {
  AlertTriangle,
  CheckCircle2,
  Clock3,
  Eye,
  FileText,
  Search,
  Trash2,
} from "lucide-react";

import { toast } from "sonner";

import { PortalClienteSidebar } from "../../../components/PortalClienteSidebar";
import { Header } from "../../../components/Header";
import { apiFetch } from "../../../services/api";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000";

type Documento = {
  id: number;
  nome: string;
  arquivo?: string | null;
  caminho?: string | null;
  status: string;
  criadoEm: string;
};

function formatarData(data?: string) {
  if (!data) return "-";

  return new Date(data).toLocaleDateString("pt-BR");
}

function normalizarStatus(status?: string) {
  return String(status || "").toUpperCase();
}

function corStatus(status: string) {
  const s = normalizarStatus(status);

  if (s === "ENVIADO") {
    return "bg-green-100 text-green-700";
  }

  if (s === "PENDENTE") {
    return "bg-yellow-100 text-yellow-700";
  }

  if (s === "ATRASADO") {
    return "bg-red-100 text-red-700";
  }

  if (s === "ANALISADO") {
    return "bg-purple-100 text-purple-700";
  }

  if (s === "APROVADO") {
    return "bg-emerald-100 text-emerald-700";
  }

  if (s === "RECUSADO") {
    return "bg-red-100 text-red-700";
  }

  return "bg-[#172E49]/10 text-[#172E49]";
}

function montarLinkArquivo(documento: Documento) {
  const arquivoSalvo = documento.arquivo || documento.caminho;

  if (!arquivoSalvo) {
    return "#";
  }

  if (arquivoSalvo.startsWith("http")) {
    return arquivoSalvo;
  }

  const caminhoNormalizado = arquivoSalvo.replaceAll("\\", "/");

  const nomeArquivo =
    caminhoNormalizado.split("/").pop() || caminhoNormalizado;

  return `${API_URL}/uploads/${nomeArquivo}`;
}

export default function PortalClienteDocumentosPage() {
  const [documentos, setDocumentos] = useState<Documento[]>([]);
  const [carregando, setCarregando] = useState(true);

  const [busca, setBusca] = useState("");
  const [filtroStatus, setFiltroStatus] = useState("TODOS");

  async function carregarDocumentos() {
    try {
      setCarregando(true);

      const data = await apiFetch("/portal-cliente/documentos");

      setDocumentos(
        Array.isArray(data?.documentos) ? data.documentos : []
      );
    } catch (error) {
      console.error(error);
      toast.error("Erro ao carregar documentos.");
    } finally {
      setCarregando(false);
    }
  }

  useEffect(() => {
    carregarDocumentos();
  }, []);

  async function excluirDocumento(id: number) {
    const confirmar = window.confirm(
      "Tem certeza que deseja excluir este documento?"
    );

    if (!confirmar) return;

    const toastId = toast.loading("Excluindo documento...");

    try {
      await apiFetch(`/portal-cliente/documentos/${id}`, {
        method: "DELETE",
      });

      toast.success("Documento excluído com sucesso.", {
        id: toastId,
      });

      await carregarDocumentos();
    } catch (error) {
      console.error(error);

      toast.error("Erro ao excluir documento.", {
        id: toastId,
      });
    }
  }

  function abrirDocumento(doc: Documento) {
    const link = montarLinkArquivo(doc);

    if (!link || link === "#") {
      toast.warning("Arquivo não encontrado.");
      return;
    }

    window.open(link, "_blank");
  }

  const documentosFiltrados = documentos.filter((doc) => {
    const termo = busca.toLowerCase();

    const correspondeBusca =
      doc.nome.toLowerCase().includes(termo) ||
      doc.status.toLowerCase().includes(termo);

    const correspondeStatus =
      filtroStatus === "TODOS" ||
      normalizarStatus(doc.status) === filtroStatus;

    return correspondeBusca && correspondeStatus;
  });

  const totalEnviados = documentos.filter(
    (doc) => normalizarStatus(doc.status) === "ENVIADO"
  ).length;

  const totalPendentes = documentos.filter(
    (doc) => normalizarStatus(doc.status) === "PENDENTE"
  ).length;

  const totalAtrasados = documentos.filter(
    (doc) => normalizarStatus(doc.status) === "ATRASADO"
  ).length;

  const totalRecebidos = documentos.length;

  const dadosGrafico = [
    {
      nome: "Enviados",
      valor: totalEnviados,
      cor: "#16A34A",
    },
    {
      nome: "Pendentes",
      valor: totalPendentes,
      cor: "#EAB308",
    },
    {
      nome: "Atrasados",
      valor: totalAtrasados,
      cor: "#DC2626",
    },
    {
      nome: "Recebidos",
      valor: totalRecebidos,
      cor: "#2563EB",
    },
  ];

  return (
    <>
      <PortalClienteSidebar />

      <main className="ml-[260px] min-h-screen bg-[#F5F7FA] p-8 xl:p-12">
        <Header
          title="Documentos"
          subtitle="Acompanhe os documentos vinculados ao escritório"
        />

        <section className="mb-8 grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-2xl border border-green-100 bg-green-50 p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-green-700">
                  Enviados
                </p>

                <h3 className="mt-2 text-3xl font-bold text-green-700">
                  {totalEnviados}
                </h3>
              </div>

              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-green-700 shadow-sm">
                <CheckCircle2 size={24} />
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-yellow-100 bg-yellow-50 p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-yellow-700">
                  Pendentes
                </p>

                <h3 className="mt-2 text-3xl font-bold text-yellow-700">
                  {totalPendentes}
                </h3>
              </div>

              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-yellow-700 shadow-sm">
                <Clock3 size={24} />
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-red-100 bg-red-50 p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-red-700">
                  Atrasados
                </p>

                <h3 className="mt-2 text-3xl font-bold text-red-700">
                  {totalAtrasados}
                </h3>
              </div>

              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-red-700 shadow-sm">
                <AlertTriangle size={24} />
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-blue-100 bg-blue-50 p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-blue-700">
                  Recebidos
                </p>

                <h3 className="mt-2 text-3xl font-bold text-blue-700">
                  {totalRecebidos}
                </h3>
              </div>

              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-blue-700 shadow-sm">
                <FileText size={24} />
              </div>
            </div>
          </div>
        </section>

        <section className="rounded-3xl border border-gray-100 bg-white p-6 shadow-sm">
          <div className="mb-6 flex flex-col gap-4 border-b border-gray-100 pb-5 xl:flex-row xl:items-center xl:justify-between">
            <div>
              <h2 className="text-xl font-bold text-[#172E49]">
                Meus documentos
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                Visualize os documentos enviados e acompanhe seus status.
              </p>
            </div>

            <div className="flex flex-col gap-3 md:flex-row">
              <div className="relative">
                <Search
                  size={18}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                />

                <input
                  value={busca}
                  onChange={(e) => setBusca(e.target.value)}
                  placeholder="Buscar documento..."
                  className="h-11 w-full rounded-xl border border-gray-200 bg-[#F5F7FA] pl-10 pr-4 text-sm outline-none transition focus:border-[#172E49] md:w-72"
                />
              </div>

              <select
                value={filtroStatus}
                onChange={(e) => setFiltroStatus(e.target.value)}
                className="h-11 rounded-xl border border-gray-200 bg-[#F5F7FA] px-4 text-sm font-semibold outline-none transition focus:border-[#172E49]"
              >
                <option value="TODOS">Todos status</option>
                <option value="ENVIADO">Enviado</option>
                <option value="PENDENTE">Pendente</option>
                <option value="ATRASADO">Atrasado</option>
                <option value="ANALISADO">Analisado</option>
                <option value="APROVADO">Aprovado</option>
                <option value="RECUSADO">Recusado</option>
              </select>
            </div>
          </div>

          <div className="overflow-hidden rounded-2xl border border-gray-100">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#F5F7FA]">
                <tr className="text-gray-600">
                  <th className="px-5 py-4">Documento</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4">Data</th>
                  <th className="px-5 py-4 text-center">Ações</th>
                </tr>
              </thead>

              <tbody>
                {carregando ? (
                  [...Array(5)].map((_, index) => (
                    <tr key={index} className="border-t border-gray-100">
                      <td className="px-5 py-5">
                        <div className="h-5 w-44 animate-pulse rounded bg-gray-200" />
                      </td>

                      <td className="px-5 py-5">
                        <div className="h-5 w-24 animate-pulse rounded bg-gray-200" />
                      </td>

                      <td className="px-5 py-5">
                        <div className="h-5 w-20 animate-pulse rounded bg-gray-200" />
                      </td>

                      <td className="px-5 py-5">
                        <div className="mx-auto h-5 w-32 animate-pulse rounded bg-gray-200" />
                      </td>
                    </tr>
                  ))
                ) : documentosFiltrados.length === 0 ? (
                  <tr>
                    <td
                      colSpan={4}
                      className="px-5 py-10 text-center text-gray-500"
                    >
                      Nenhum documento encontrado.
                    </td>
                  </tr>
                ) : (
                  documentosFiltrados.map((doc) => (
                    <tr
                      key={doc.id}
                      className="border-t border-gray-100 transition hover:bg-[#F9FAFB]"
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#172E49]/10 text-[#172E49]">
                            <FileText size={20} />
                          </div>

                          <div>
                            <p className="font-semibold text-gray-800">
                              {doc.nome}
                            </p>

                            <p className="text-xs text-gray-500">
                              Documento do escritório
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-bold ${corStatus(
                            doc.status
                          )}`}
                        >
                          {doc.status}
                        </span>
                      </td>

                      <td className="px-5 py-4 text-gray-600">
                        {formatarData(doc.criadoEm)}
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex justify-center gap-2">
                          <button
                            type="button"
                            onClick={() => abrirDocumento(doc)}
                            aria-label="Abrir documento"
                            title="Abrir"
                            className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#172E49]/10 text-[#172E49] transition hover:bg-[#172E49] hover:text-white"
                          >
                            <Eye size={16} />
                          </button>

                          <button
                            type="button"
                            onClick={() => excluirDocumento(doc.id)}
                            aria-label="Excluir documento"
                            title="Excluir"
                            className="flex h-9 w-9 items-center justify-center rounded-lg bg-red-50 text-red-600 transition hover:bg-red-600 hover:text-white"
                          >
                            <Trash2 size={16} />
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

        <section className="mt-8 rounded-3xl border border-gray-100 bg-white p-6 shadow-sm">
          <h2 className="mb-2 text-lg font-bold text-[#172E49]">
            Resumo dos documentos
          </h2>

          <p className="mb-4 text-sm text-gray-500">
            Visão geral dos documentos enviados, pendentes, atrasados e recebidos.
          </p>

          <div className="h-[320px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={dadosGrafico}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="nome" />
                <YAxis allowDecimals={false} />
                <Tooltip />

                <Bar dataKey="valor" radius={[8, 8, 0, 0]}>
                  {dadosGrafico.map((item) => (
                    <Cell key={item.nome} fill={item.cor} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </main>
    </>
  );
}
