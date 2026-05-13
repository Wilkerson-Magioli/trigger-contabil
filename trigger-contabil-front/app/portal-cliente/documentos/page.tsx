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
  return data.substring(0, 10).split("-").reverse().join("/");
}

function normalizarStatus(status?: string) {
  return String(status || "").toUpperCase();
}

function corStatus(status: string) {
  const s = normalizarStatus(status);

  if (s === "ENVIADO") return "text-green-600";
  if (s === "PENDENTE") return "text-yellow-600";
  if (s === "ATRASADO") return "text-red-600";
  if (s === "ANALISADO") return "text-purple-600";
  if (s === "APROVADO") return "text-green-700";
  if (s === "RECUSADO") return "text-red-700";

  return "text-[#172E49]";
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
  const [mensagem, setMensagem] = useState("");
  const [carregando, setCarregando] = useState(true);

  async function carregarDocumentos() {
    try {
      setCarregando(true);

      const data = await apiFetch("/portal-cliente/documentos");

      setDocumentos(
        Array.isArray(data?.documentos) ? data.documentos : []
      );
    } catch (error) {
      console.error(error);
      setMensagem("Erro ao carregar documentos.");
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

    try {
      await apiFetch(`/portal-cliente/documentos/${id}`, {
        method: "DELETE",
      });

      setMensagem("Documento excluído com sucesso.");
      await carregarDocumentos();
    } catch (error) {
      console.error(error);
      setMensagem("Erro ao excluir documento.");
    }
  }

  const totalEnviados = documentos.filter(
    (doc) => normalizarStatus(doc.status) === "ENVIADO"
  ).length;

  const totalPendentes = documentos.filter(
    (doc) => normalizarStatus(doc.status) === "PENDENTE"
  ).length;

  const totalAtrasados = documentos.filter(
    (doc) => normalizarStatus(doc.status) === "ATRASADO"
  ).length;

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
  ];

  return (
    <>
      <PortalClienteSidebar />

      <main className="ml-[260px] min-h-screen bg-[#F5F7FA] p-12">
        <Header
          title="Documentos"
          subtitle="Acompanhe seus documentos vinculados ao escritório"
        />

        {mensagem && (
          <div className="mb-5 rounded-md bg-white p-3 text-sm font-semibold text-[#172E49] shadow-sm">
            {mensagem}
          </div>
        )}

        <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
          <h2 className="mb-4 text-lg font-bold text-[#172E49]">
            Meus documentos
          </h2>

          <table className="w-full text-center text-sm">
            <thead>
              <tr className="text-gray-600">
                <th className="py-4">Documento</th>
                <th>Status</th>
                <th>Data</th>
                <th>Ações</th>
              </tr>
            </thead>

            <tbody>
              {carregando ? (
                <tr>
                  <td colSpan={4} className="py-8 text-gray-500">
                    Carregando documentos...
                  </td>
                </tr>
              ) : documentos.length === 0 ? (
                <tr>
                  <td colSpan={4} className="py-8 text-gray-500">
                    Nenhum documento encontrado.
                  </td>
                </tr>
              ) : (
                documentos.map((doc) => {
                  const possuiArquivo = Boolean(doc.arquivo || doc.caminho);

                  return (
                    <tr key={doc.id} className="bg-gray-50 font-semibold">
                      <td className="border-b-8 border-white py-4">
                        {doc.nome}
                      </td>

                      <td
                        className={`border-b-8 border-white ${corStatus(
                          doc.status
                        )}`}
                      >
                        {doc.status}
                      </td>

                      <td className="border-b-8 border-white">
                        {formatarData(doc.criadoEm)}
                      </td>

                      <td className="border-b-8 border-white">
                        <div className="flex items-center justify-center gap-4">
                          {possuiArquivo ? (
                            <a
                              href={montarLinkArquivo(doc)}
                              target="_blank"
                              rel="noreferrer"
                              className="font-semibold text-green-700 hover:underline"
                            >
                              Abrir
                            </a>
                          ) : (
                            <span className="font-semibold text-gray-400">
                              Sem arquivo
                            </span>
                          )}

                          <button
                            type="button"
                            onClick={() => excluirDocumento(doc.id)}
                            className="font-semibold text-red-600 hover:underline"
                          >
                            Excluir
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </section>

        <section className="mt-8 rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
          <h2 className="mb-2 text-lg font-bold text-[#172E49]">
            Resumo dos documentos
          </h2>

          <p className="mb-4 text-sm text-gray-500">
            Visão geral dos documentos enviados, pendentes e atrasados.
          </p>

          <div className="h-[300px]">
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