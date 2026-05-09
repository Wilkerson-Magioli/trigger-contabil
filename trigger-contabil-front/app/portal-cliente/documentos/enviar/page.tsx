"use client";

import { useState } from "react";
import { apiFetch } from "../../../../services/api";

export default function EnviarDocumentoClientePage() {
  const [arquivo, setArquivo] = useState<File | null>(null);
  const [mensagem, setMensagem] = useState("");

  async function enviar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!arquivo) {
      setMensagem("Selecione um arquivo.");
      return;
    }

    const formData = new FormData();
    formData.append("arquivo", arquivo);

    await apiFetch("/portal-cliente/documentos/enviar", {
      method: "POST",
      body: formData,
    });

    setMensagem("Documento enviado com sucesso.");
    setArquivo(null);
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F5F7FA]">
      <form
        onSubmit={enviar}
        className="w-full max-w-[520px] rounded-xl bg-white p-8 shadow-md"
      >
        <h1 className="mb-2 text-3xl font-bold text-[#172E49]">
          Enviar documento
        </h1>

        <p className="mb-6 text-sm text-gray-600">
          Selecione o arquivo solicitado pelo escritório.
        </p>

        <input
          type="file"
          className="mb-5 w-full rounded-md border p-3"
          onChange={(e) =>
            setArquivo(e.target.files ? e.target.files[0] : null)
          }
        />

        <button
          type="submit"
          className="w-full rounded-md bg-[#172E49] py-3 font-semibold text-white hover:bg-[#1F3F63]"
        >
          Enviar
        </button>

        {mensagem && (
          <p className="mt-4 text-center text-sm font-semibold text-[#172E49]">
            {mensagem}
          </p>
        )}

        <a
          href="/portal-cliente/dashboard"
          className="mt-5 block text-center text-sm font-semibold text-[#172E49]"
        >
          Voltar para o portal
        </a>
      </form>
    </main>
  );
}