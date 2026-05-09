"use client";

import { useRef, useState } from "react";
import { Sidebar } from "../../components/Sidebar";
import { Header } from "../../components/Header";
import { apiFetch } from "../../services/api";

type Historico = {
  id: string;
  arquivo: string;
  tipo: string;
  data: string;
  status: "Concluído" | "Processando" | "Erro";
};

const historicoInicial: Historico[] = [
  {
    id: "1",
    arquivo: "clientes.csv",
    tipo: "Clientes",
    data: "19/04/26",
    status: "Concluído",
  },
  {
    id: "2",
    arquivo: "documentos.xlsx",
    tipo: "Documentos",
    data: "18/04/26",
    status: "Processando",
  },
  {
    id: "3",
    arquivo: "financeiro.csv",
    tipo: "Financeiro",
    data: "17/04/26",
    status: "Erro",
  },
];

const clientes = [
  "Empresa ABC Ltda.",
  "ARBAS Ltda.",
  "Top Brasil Ltda.",
];

function corStatus(status: Historico["status"]) {
  if (status === "Concluído") return "text-green-600";
  if (status === "Processando") return "text-blue-600";
  return "text-red-600";
}

export default function ArquivosPage() {
  const inputImportacaoRef = useRef<HTMLInputElement | null>(null);
  const inputExportacaoRef = useRef<HTMLInputElement | null>(null);

  const [arquivoImportacao, setArquivoImportacao] = useState<File | null>(null);
  const [arquivoExportacao, setArquivoExportacao] = useState<File | null>(null);
  const [clienteSelecionado, setClienteSelecionado] = useState("");
  const [mensagem, setMensagem] = useState("");
  const [historico, setHistorico] = useState<Historico[]>(historicoInicial);

  async function importarArquivo() {
    if (!arquivoImportacao) {
      setMensagem("Selecione um arquivo para importar.");
      return;
    }

    const formData = new FormData();
    formData.append("arquivo", arquivoImportacao);

    await apiFetch("/arquivos", {
      method: "POST",
      body: formData,
    }).catch(() => null);

    const novoItem: Historico = {
      id: String(Date.now()),
      arquivo: arquivoImportacao.name,
      tipo: identificarTipo(arquivoImportacao.name),
      data: new Date().toLocaleDateString("pt-BR"),
      status: "Concluído",
    };

    setHistorico([novoItem, ...historico]);
    setArquivoImportacao(null);
    setMensagem("Arquivo importado com sucesso.");
  }

  async function enviarParaCliente() {
    if (!clienteSelecionado) {
      setMensagem("Selecione um cliente.");
      return;
    }

    if (!arquivoExportacao) {
      setMensagem("Selecione um arquivo para enviar ao cliente.");
      return;
    }

    const formData = new FormData();
    formData.append("arquivo", arquivoExportacao);
    formData.append("cliente", clienteSelecionado);

    await apiFetch("/arquivos/enviar-cliente", {
      method: "POST",
      body: formData,
    }).catch(() => null);

    const novoItem: Historico = {
      id: String(Date.now()),
      arquivo: arquivoExportacao.name,
      tipo: "Envio ao cliente",
      data: new Date().toLocaleDateString("pt-BR"),
      status: "Concluído",
    };

    setHistorico([novoItem, ...historico]);
    setArquivoExportacao(null);
    setClienteSelecionado("");
    setMensagem("Arquivo enviado para o cliente com sucesso.");
  }

  function identificarTipo(nomeArquivo: string) {
    const nome = nomeArquivo.toLowerCase();

    if (nome.includes("cliente")) return "Clientes";
    if (nome.includes("documento")) return "Documentos";
    if (nome.includes("financeiro")) return "Financeiro";

    return "Importação";
  }

  return (
    <>
      <Sidebar />

      <main className="ml-[260px] min-h-screen bg-white p-12">
        <Header title="Arquivos" subtitle="Gestão de documentos" />

        {mensagem && (
          <div className="mb-5 rounded-md bg-[#F5F7FA] p-3 text-sm font-semibold text-[#172E49]">
            {mensagem}
          </div>
        )}

        <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <h2 className="text-lg font-bold">Importação de arquivos</h2>
          <p className="text-sm text-gray-600">
            Arraste um arquivo ou selecione para importar
          </p>

          <div
            onClick={() => inputImportacaoRef.current?.click()}
            className="mt-5 flex h-32 cursor-pointer flex-col items-center justify-center rounded-md border-4 border-dashed border-gray-200 text-center hover:bg-[#F5F7FA]"
          >
            <p className="mb-3 text-sm text-gray-500">
              Arraste o arquivo ou clique para enviar
            </p>

            <button
              type="button"
              className="rounded-md border border-gray-500 px-4 py-2 text-sm font-semibold"
            >
              Selecionar arquivos
            </button>

            {arquivoImportacao && (
              <p className="mt-3 text-sm font-semibold text-[#172E49]">
                {arquivoImportacao.name}
              </p>
            )}
          </div>

          <input
            ref={inputImportacaoRef}
            type="file"
            className="hidden"
            onChange={(e) =>
              setArquivoImportacao(e.target.files ? e.target.files[0] : null)
            }
          />

          <button
            type="button"
            onClick={importarArquivo}
            className="mt-4 rounded-md bg-[#172E49] px-6 py-3 text-sm font-semibold text-white hover:bg-[#1F3F63]"
          >
            Importar arquivo
          </button>
        </section>

        <section className="mt-6 rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <h2 className="text-lg font-bold">
            Exportação de arquivos aos clientes
          </h2>

          <p className="text-sm text-gray-600">
            Selecione o cliente e envie documentos prontos
          </p>

          <div className="mt-5 border border-gray-200 p-5">
            <label className="text-sm font-bold">Cliente</label>

            <div className="mt-2 flex flex-wrap items-center gap-4">
              <select
                value={clienteSelecionado}
                onChange={(e) => setClienteSelecionado(e.target.value)}
                className="w-[260px] rounded-md border border-gray-500 px-4 py-3 text-sm outline-none focus:border-[#172E49]"
              >
                <option value="">Selecione o cliente</option>

                {clientes.map((cliente) => (
                  <option key={cliente} value={cliente}>
                    {cliente}
                  </option>
                ))}
              </select>

              <button
                type="button"
                onClick={() => inputExportacaoRef.current?.click()}
                className="rounded-md border border-gray-500 px-5 py-3 text-sm font-semibold hover:bg-[#F5F7FA]"
              >
                Selecionar arquivo
              </button>

              {arquivoExportacao && (
                <span className="text-sm font-semibold text-[#172E49]">
                  {arquivoExportacao.name}
                </span>
              )}
            </div>

            <input
              ref={inputExportacaoRef}
              type="file"
              className="hidden"
              onChange={(e) =>
                setArquivoExportacao(e.target.files ? e.target.files[0] : null)
              }
            />

            <button
              type="button"
              onClick={enviarParaCliente}
              className="mt-4 rounded-md bg-[#172E49] px-6 py-3 text-sm font-semibold text-white hover:bg-[#1F3F63]"
            >
              Enviar para cliente
            </button>
          </div>
        </section>

        <section className="mt-6 rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <h2 className="text-lg font-bold">Histórico de importações</h2>
          <p className="mb-5 text-sm text-gray-600">
            Acompanhe o status dos arquivos importados
          </p>

          <table className="w-full text-center text-sm">
            <thead>
              <tr className="bg-gray-200 text-gray-700">
                <th className="py-4">Arquivo</th>
                <th>Tipo</th>
                <th>Data</th>
                <th>Status</th>
                <th>Ações</th>
              </tr>
            </thead>

            <tbody>
              {historico.map((item) => (
                <tr key={item.id} className="bg-gray-50 font-semibold">
                  <td className="border-b-8 border-white py-4">
                    {item.arquivo}
                  </td>

                  <td className="border-b-8 border-white">
                    {item.tipo}
                  </td>

                  <td className="border-b-8 border-white">
                    {item.data}
                  </td>

                  <td
                    className={`border-b-8 border-white ${corStatus(
                      item.status
                    )}`}
                  >
                    {item.status}
                  </td>

                  <td className="border-b-8 border-white">
                    <button className="font-semibold text-[#172E49] hover:underline">
                      Ver
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </main>
    </>
  );
}