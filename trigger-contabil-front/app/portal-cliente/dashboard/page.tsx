"use client";

import { useEffect, useRef, useState } from "react";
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

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000";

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
  const [mensagem, setMensagem] = useState("");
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
      setMensagem("Erro ao carregar dashboard.");
    } finally {
      setCarregando(false);
    }
  }

  useEffect(() => {
    carregarDashboard();
  }, []);

  async function enviarDocumento() {
    if (!tipo) {
      setMensagem("Selecione o tipo de envio.");
      return;
    }

    if (!arquivo) {
      setMensagem("Selecione um arquivo.");
      return;
    }

    try {
      const token = localStorage.getItem("token");

      if (!token) {
        setMensagem("Token não encontrado. Faça login novamente.");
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

      setMensagem("Documento enviado ao escritório com sucesso.");
      setTipo("");
      setArquivo(null);

      if (inputRef.current) {
        inputRef.current.value = "";
      }

      await carregarDashboard();
    } catch (error) {
      console.error(error);
      setMensagem("Erro ao enviar documento.");
    }
  }

  return (
    <>
      <PortalClienteSidebar />

      <main className="ml-[260px] min-h-screen bg-[#F5F7FA] p-12">
        <section className="mb-8">
          <h1 className="text-3xl font-bold text-black">
            Olá, {cliente?.nome || "Cliente"}
          </h1>

          <p className="mt-2 text-sm text-gray-600">
            Aqui estão suas pendências, documentos recentes e área de envio
          </p>
        </section>

        {mensagem && (
          <div className="mb-5 rounded-md bg-white p-3 text-sm font-semibold text-[#172E49] shadow-sm">
            {mensagem}
          </div>
        )}

        <section className="mb-8 grid grid-cols-3 gap-6">
          <div className="rounded-xl border border-yellow-200 bg-yellow-50 p-5 shadow-sm">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-lg font-bold text-yellow-700">
                Pendências
              </h3>
              <div className="h-3 w-3 rounded-full bg-yellow-500" />
            </div>

            <p className="mb-4 text-xs text-yellow-700">
              Documentos aguardando envio
            </p>

            {carregando ? (
              <p className="text-sm">Carregando...</p>
            ) : pendencias.length === 0 ? (
              <p className="text-sm">Nenhuma pendência encontrada.</p>
            ) : (
              <ul className="space-y-2 text-sm">
                {pendencias.map((item) => (
                  <li key={item.id}>{item.nome}</li>
                ))}
              </ul>
            )}
          </div>

          <div className="rounded-xl border border-green-200 bg-green-50 p-5 shadow-sm">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-lg font-bold text-green-700">
                Documentos recentes
              </h3>
              <div className="h-3 w-3 rounded-full bg-green-500" />
            </div>

            <p className="mb-4 text-xs text-green-700">
              Últimos documentos vinculados à empresa
            </p>

            {carregando ? (
              <p className="text-sm">Carregando...</p>
            ) : documentosRecentes.length === 0 ? (
              <p className="text-sm">Nenhum documento encontrado.</p>
            ) : (
              <ul className="space-y-2 text-sm">
                {documentosRecentes.map((item) => (
                  <li key={item.id}>{item.nome}</li>
                ))}
              </ul>
            )}
          </div>

          <div className="rounded-xl border border-red-200 bg-red-50 p-5 shadow-sm">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-lg font-bold text-red-700">
                Notificações
              </h3>
              <div className="h-3 w-3 rounded-full bg-red-500" />
            </div>

            <p className="mb-4 text-xs text-red-700">
              Avisos importantes do escritório
            </p>

            {notificacoes.length === 0 ? (
              <p className="text-sm">Nenhuma notificação encontrada.</p>
            ) : (
              <ul className="space-y-2 text-sm">
                {notificacoes.map((item) => (
                  <li key={item.id}>{item.mensagem}</li>
                ))}
              </ul>
            )}
          </div>
        </section>

        <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
          <h3 className="text-lg font-bold text-[#172E49]">
            Envio de documentos
          </h3>

          <p className="mt-2 text-sm text-gray-500">
            Envie os arquivos solicitados pelo escritório contábil
          </p>

          <div className="mt-8 grid grid-cols-[260px_1fr] gap-6">
            <div>
              <label className="text-sm font-bold">
                Tipo de envio
              </label>

              <select
                value={tipo}
                onChange={(e) => setTipo(e.target.value)}
                className="mt-2 w-full rounded-md border border-gray-300 bg-white px-4 py-3 text-sm outline-none focus:border-[#172E49]"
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
                className="mt-4 w-full rounded-md bg-[#172E49] py-3 text-sm font-semibold text-white hover:bg-[#1F3F63]"
              >
                Enviar ao escritório
              </button>
            </div>

            <div
              onClick={() => inputRef.current?.click()}
              className="flex h-[100px] cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-gray-300 bg-white text-center hover:bg-[#F5F7FA]"
            >
              <p className="mb-2 text-sm text-gray-500">
                Arraste o arquivo ou clique para enviar
              </p>

              <button
                type="button"
                className="rounded-md border border-gray-400 bg-white px-5 py-2 text-sm font-semibold"
              >
                Selecionar arquivos
              </button>

              {arquivo && (
                <p className="mt-2 text-sm font-semibold text-[#172E49]">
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
        </section>
      </main>
    </>
  );
}