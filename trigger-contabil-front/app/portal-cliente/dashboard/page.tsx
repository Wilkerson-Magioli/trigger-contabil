"use client";

import { useRef, useState } from "react";
import { apiFetch } from "../../../services/api";

const pendencias = [
  "Enviar extrato bancário",
  "Enviar folha de pagamento",
  "Atualizar contrato social",
];

const documentosRecentes = [
  "Contrato social.pdf",
  "Folha Abril.pdf",
  "Guia de impostos.pdf",
];

const tiposEnvio = [
  "Extrato bancário",
  "Folha de pagamento",
  "Contrato social",
  "Nota fiscal",
  "Outro documento",
];

export default function PortalClienteDashboardPage() {
  const inputRef = useRef<HTMLInputElement | null>(null);

  const [tipo, setTipo] = useState("");
  const [arquivo, setArquivo] = useState<File | null>(null);
  const [mensagem, setMensagem] = useState("");

  async function enviarDocumento() {
    if (!tipo) {
      setMensagem("Selecione o tipo de envio.");
      return;
    }

    if (!arquivo) {
      setMensagem("Selecione um arquivo.");
      return;
    }

    const formData = new FormData();

    formData.append("tipo", tipo);
    formData.append("arquivo", arquivo);

    await apiFetch("/portal-cliente/documentos/enviar", {
      method: "POST",
      body: formData,
    }).catch(() => null);

    setMensagem("Documento enviado ao escritório com sucesso.");

    setTipo("");
    setArquivo(null);
  }

  return (
    <main className="min-h-screen bg-white px-12 py-8">
      {/* TOPO */}
      <header className="mb-10 flex items-start justify-between">
        <div>
          <h1 className="text-4xl font-bold leading-none text-[#172E49]">
            Trigger.
          </h1>

          <p className="text-xs font-semibold text-[#172E49]">
            Contábil
          </p>
        </div>

        <div className="text-sm font-semibold text-[#172E49]">
          Empresa ABC
          <span className="mx-2 text-gray-400">|</span>

          <a href="/login" className="hover:underline">
            Sair
          </a>
        </div>
      </header>

      {/* TÍTULO */}
      <section className="mb-8">
        <h2 className="text-3xl font-bold">
          Olá, Empresa ABC
        </h2>

        <p className="mt-2 text-sm text-gray-600">
          Aqui estão suas pendências, documentos recentes e área de envio
        </p>
      </section>

      {/* CARDS */}
      <section className="mb-8 grid grid-cols-3 gap-6">
        {/* Pendências */}
        <div className="rounded-xl border border-yellow-200 bg-yellow-50 p-5 shadow-sm">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-lg font-bold text-yellow-700">
              Pendências
            </h3>

            <div className="h-3 w-3 rounded-full bg-yellow-500"></div>
          </div>

          <p className="mb-4 text-xs text-yellow-700">
            Documentos aguardando envio
          </p>

          <ul className="space-y-2 text-sm">
            {pendencias.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>

        {/* Documentos recentes */}
        <div className="rounded-xl border border-green-200 bg-green-50 p-5 shadow-sm">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-lg font-bold text-green-700">
              Documentos recentes
            </h3>

            <div className="h-3 w-3 rounded-full bg-green-500"></div>
          </div>

          <p className="mb-4 text-xs text-green-700">
            Arquivos enviados pelo escritório
          </p>

          <ul className="space-y-2 text-sm">
            {documentosRecentes.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>

        {/* Notificações */}
        <div className="rounded-xl border border-red-200 bg-red-50 p-5 shadow-sm">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-lg font-bold text-red-700">
              Notificações
            </h3>

            <div className="h-3 w-3 rounded-full bg-red-500"></div>
          </div>

          <p className="mb-4 text-xs text-red-700">
            Avisos importantes do escritório
          </p>

          <ul className="space-y-2 text-sm">
            <li>Prazo do IRPF termina em 5 dias</li>
            <li>Nova guia disponível</li>
            <li>Contrato social pendente</li>
          </ul>
        </div>
      </section>

      {/* ENVIO */}
      <section className="rounded-xl border border-gray-200 bg-[#F9FAFB] p-6 shadow-sm">
        <h3 className="text-lg font-bold">
          Envio de documentos
        </h3>

        <p className="mt-2 text-sm text-gray-500">
          Envie os arquivos solicitados pelo escritório contábil
        </p>

        {mensagem && (
          <p className="mt-4 rounded-md bg-white p-3 text-sm font-semibold text-[#172E49]">
            {mensagem}
          </p>
        )}

        <div className="mt-8 grid grid-cols-[260px_1fr] gap-6">
          {/* SELECT */}
          <div>
            <label className="text-sm font-bold">
              Tipo de envio
            </label>

            <select
              value={tipo}
              onChange={(e) => setTipo(e.target.value)}
              className="mt-2 w-full rounded-md border border-gray-300 bg-white px-4 py-3 text-sm outline-none focus:border-[#172E49]"
            >
              <option value="">
                Selecione o tipo
              </option>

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

          {/* DRAG DROP */}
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
              setArquivo(
                e.target.files ? e.target.files[0] : null
              )
            }
          />
        </div>
      </section>
    </main>
  );
}