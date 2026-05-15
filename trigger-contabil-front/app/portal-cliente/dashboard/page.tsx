"use client";

import { useEffect, useRef, useState } from "react";
import {
  BellRing,
  CheckCircle2,
  Clock3,
  FileText,
  Send,
  UploadCloud,
} from "lucide-react";
import { toast } from "sonner";

import { PortalClienteSidebar } from "../../../components/PortalClienteSidebar";
import { apiFetch } from "../../../services/api";

type Cliente = {
  id: number;
  nome: string;
};

type Documento = {
  id: number;
  nome: string;
  arquivo?: string;
  status: string;
  criadoEm: string;
};

type Notificacao = {
  id: number;
  tipo: string;
  mensagem: string;
  lida: boolean;
  criadoEm: string;
};

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000";

const tiposEnvio = [
  "Extrato bancário",
  "Folha de pagamento",
  "Contrato social",
  "Nota fiscal",
  "Outro documento",
];

export default function PortalClienteDashboardPage() {
  const inputRef = useRef<HTMLInputElement | null>(null);

  const [cliente, setCliente] = useState<Cliente | null>(null);
  const [pendencias, setPendencias] = useState<Documento[]>([]);
  const [documentosRecentes, setDocumentosRecentes] = useState<Documento[]>([]);
  const [notificacoes, setNotificacoes] = useState<Notificacao[]>([]);

  const [tipo, setTipo] = useState("");
  const [arquivo, setArquivo] = useState<File | null>(null);
  const [carregando, setCarregando] = useState(true);

  async function carregarDashboard() {
    try {
      setCarregando(true);

      const data = await apiFetch("/portal-cliente/dashboard");

      setCliente(data?.cliente || null);
      setPendencias(Array.isArray(data?.pendencias) ? data.pendencias : []);
      setDocumentosRecentes(
        Array.isArray(data?.documentosRecentes)
          ? data.documentosRecentes
          : []
      );
      setNotificacoes(
        Array.isArray(data?.notificacoes) ? data.notificacoes : []
      );
    } catch (error) {
      console.error(error);
      toast.error("Erro ao carregar dashboard.");
    } finally {
      setCarregando(false);
    }
  }

  useEffect(() => {
    carregarDashboard();
  }, []);

  async function enviarDocumento() {
    if (!tipo) {
      toast.warning("Selecione o tipo de envio.");
      return;
    }

    if (!arquivo) {
      toast.warning("Selecione um arquivo.");
      return;
    }

    const toastId = toast.loading("Enviando documento ao escritório...");

    try {
      const token = localStorage.getItem("token");

      if (!token) {
        toast.error("Token não encontrado. Faça login novamente.", {
          id: toastId,
        });
        return;
      }

      const formData = new FormData();
      formData.append("nome", tipo);
      formData.append("arquivo", arquivo);

      const resposta = await fetch(
        `${API_URL}/portal-cliente/documentos/enviar`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          body: formData,
        }
      );

      if (!resposta.ok) {
        throw new Error("Erro ao enviar documento.");
      }

      toast.success("Documento enviado ao escritório com sucesso.", {
        id: toastId,
      });

      setTipo("");
      setArquivo(null);

      if (inputRef.current) {
        inputRef.current.value = "";
      }

      await carregarDashboard();
    } catch (error) {
      console.error(error);
      toast.error("Erro ao enviar documento.", {
        id: toastId,
      });
    }
  }

  return (
    <>
      <PortalClienteSidebar />

      <main className="ml-[260px] min-h-screen bg-[#F5F7FA] p-8 xl:p-12">
        <section className="mb-8 overflow-hidden rounded-3xl bg-[#172E49] p-8 text-white shadow-sm">
          <div className="flex flex-col gap-6 xl:flex-row xl:items-center xl:justify-between">
            <div>
              <p className="text-sm font-semibold text-blue-100">
                Portal do cliente
              </p>

              <h1 className="mt-2 text-3xl font-bold">
                Olá, {cliente?.nome || "Cliente"}
              </h1>

              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-blue-100">
                Aqui estão suas pendências, documentos recentes, notificações e
                área para envio de arquivos ao escritório.
              </p>
            </div>

            <div className="rounded-2xl bg-white/10 p-5">
              <p className="text-sm text-blue-100">Resumo geral</p>
              <p className="mt-1 text-3xl font-bold">
                {pendencias.length +
                  documentosRecentes.length +
                  notificacoes.length}
              </p>
            </div>
          </div>
        </section>

        <section className="mb-8 grid grid-cols-1 gap-5 xl:grid-cols-3">
          <div className="rounded-2xl border border-yellow-100 bg-yellow-50 p-5 shadow-sm">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-yellow-700">
                  Pendências
                </h3>
                <p className="mt-1 text-xs font-semibold text-yellow-700">
                  Documentos aguardando envio
                </p>
              </div>

              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-yellow-700 shadow-sm">
                <Clock3 size={24} />
              </div>
            </div>

            <p className="mb-4 text-3xl font-bold text-yellow-700">
              {pendencias.length}
            </p>

            {carregando ? (
              <p className="text-sm text-yellow-700">Carregando...</p>
            ) : pendencias.length === 0 ? (
              <p className="text-sm text-yellow-700">
                Nenhuma pendência encontrada.
              </p>
            ) : (
              <ul className="space-y-2 text-sm text-yellow-800">
                {pendencias.slice(0, 4).map((item) => (
                  <li key={item.id} className="rounded-xl bg-white/70 p-3">
                    {item.nome}
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="rounded-2xl border border-green-100 bg-green-50 p-5 shadow-sm">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-green-700">
                  Documentos recentes
                </h3>
                <p className="mt-1 text-xs font-semibold text-green-700">
                  Últimos documentos vinculados à empresa
                </p>
              </div>

              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-green-700 shadow-sm">
                <FileText size={24} />
              </div>
            </div>

            <p className="mb-4 text-3xl font-bold text-green-700">
              {documentosRecentes.length}
            </p>

            {carregando ? (
              <p className="text-sm text-green-700">Carregando...</p>
            ) : documentosRecentes.length === 0 ? (
              <p className="text-sm text-green-700">
                Nenhum documento encontrado.
              </p>
            ) : (
              <ul className="space-y-2 text-sm text-green-800">
                {documentosRecentes.slice(0, 4).map((item) => (
                  <li key={item.id} className="rounded-xl bg-white/70 p-3">
                    {item.nome}
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="rounded-2xl border border-red-100 bg-red-50 p-5 shadow-sm">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-red-700">
                  Notificações
                </h3>
                <p className="mt-1 text-xs font-semibold text-red-700">
                  Avisos importantes do escritório
                </p>
              </div>

              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-red-700 shadow-sm">
                <BellRing size={24} />
              </div>
            </div>

            <p className="mb-4 text-3xl font-bold text-red-700">
              {notificacoes.length}
            </p>

            {carregando ? (
              <p className="text-sm text-red-700">Carregando...</p>
            ) : notificacoes.length === 0 ? (
              <p className="text-sm text-red-700">
                Nenhuma notificação encontrada.
              </p>
            ) : (
              <ul className="space-y-2 text-sm text-red-800">
                {notificacoes.slice(0, 4).map((item) => (
                  <li key={item.id} className="rounded-xl bg-white/70 p-3">
                    {item.mensagem}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>

        <section className="rounded-3xl border border-gray-100 bg-white p-6 shadow-sm">
          <div className="mb-6 flex items-center justify-between border-b border-gray-100 pb-5">
            <div>
              <h3 className="text-xl font-bold text-[#172E49]">
                Envio de documentos
              </h3>

              <p className="mt-1 text-sm text-gray-500">
                Envie os arquivos solicitados pelo escritório contábil.
              </p>
            </div>

            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#172E49]/10 text-[#172E49]">
              <UploadCloud size={24} />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 xl:grid-cols-[300px_1fr]">
            <div>
              <label className="text-sm font-bold text-gray-700">
                Tipo de envio
              </label>

              <select
                value={tipo}
                onChange={(e) => setTipo(e.target.value)}
                className="mt-2 h-12 w-full rounded-xl border border-gray-200 bg-[#F5F7FA] px-4 text-sm outline-none transition focus:border-[#172E49]"
              >
                <option value="">Selecione o tipo</option>

                {tiposEnvio.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>

              <button
                type="button"
                onClick={enviarDocumento}
                className="mt-4 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#172E49] text-sm font-semibold text-white transition hover:bg-[#1F3F63]"
              >
                <Send size={18} />
                Enviar ao escritório
              </button>
            </div>

            <div
              onClick={() => inputRef.current?.click()}
              className="flex min-h-[160px] cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed border-gray-300 bg-[#F5F7FA] p-6 text-center transition hover:border-[#172E49] hover:bg-white"
            >
              <UploadCloud size={34} className="mb-3 text-[#172E49]" />

              <p className="text-sm font-semibold text-gray-700">
                Arraste o arquivo ou clique para enviar
              </p>

              <p className="mt-1 text-xs text-gray-400">
                PDF, imagem, planilha ou documento
              </p>

              {arquivo && (
                <p className="mt-4 rounded-full bg-[#172E49]/10 px-4 py-2 text-xs font-bold text-[#172E49]">
                  {arquivo.name}
                </p>
              )}
            </div>

            <input
              ref={inputRef}
              type="file"
              className="hidden"
              onChange={(e) =>
                setArquivo(e.target.files ? e.target.files[0] : null)
              }
            />
          </div>

          <div className="mt-6 rounded-2xl border border-green-100 bg-green-50 p-4">
            <div className="flex items-start gap-3">
              <CheckCircle2 size={20} className="mt-0.5 text-green-700" />

              <div>
                <p className="text-sm font-bold text-green-700">
                  Envio seguro para o escritório
                </p>

                <p className="mt-1 text-sm text-green-700">
                  Após o envio, o documento ficará disponível para análise pela
                  equipe contábil.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}