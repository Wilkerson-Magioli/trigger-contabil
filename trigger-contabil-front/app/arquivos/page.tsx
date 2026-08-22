"use client";

import { useEffect, useRef, useState } from "react";
import {
  DownloadCloud,
  Eye,
  FileArchive,
  FileCheck2,
  FileClock,
  FolderOpen,
  Search,
  Send,
  Trash2,
  UploadCloud,
  UsersRound,
} from "lucide-react";
import { toast } from "sonner";

import { Sidebar } from "../../components/Sidebar";
import { Header } from "../../components/Header";
import { abrirArquivoSeguro, apiFetch } from "../../services/api";
import { useAuth } from "../../hooks/useAuth";
import { AuthLoading } from "@/components/AuthLoading";
import {
  ATRASO_BUSCA_MS,
  TAMANHO_MINIMO_BUSCA_CLIENTE,
} from "../../config/ui";
import {
  ClienteResumo as Cliente,
  nomeCliente as obterNomeCliente,
} from "../../types/api";

type Historico = {
  id: string;
  arquivo: string;
  cliente?: string;
  tipo: string;
  data: string;
  status: "Concluído" | "Processando" | "Erro";
  url?: string;
};

type ImportacaoApi = {
  id: number;
  nomeArquivo?: string | null;
  caminho?: string | null;
  tipo?: string | null;
  status?: string | null;
  origem?: string | null;
  criadoEm?: string | null;
  cliente?: Cliente | null;
};

function corStatus(status: Historico["status"]) {
  if (status === "Concluído") return "bg-green-100 text-green-700";
  if (status === "Processando") return "bg-blue-100 text-blue-700";
  return "bg-red-100 text-red-700";
}

function nomeCliente(cliente: Cliente) {
  return obterNomeCliente(cliente, `Cliente ${cliente.id}`);
}

function nomeClienteHistorico(cliente?: Cliente | null) {
  return obterNomeCliente(cliente, "-");
}

function extrairNomeArquivo(caminho?: string | null) {
  if (!caminho) return "";
  return caminho.replaceAll("\\", "/").split("/").pop() || "";
}

function montarUrlArquivo(caminho?: string | null, nomeArquivo?: string | null) {
  const arquivoFinal = extrairNomeArquivo(caminho) || nomeArquivo || "";

  if (!arquivoFinal) return undefined;

  return arquivoFinal;
}

function formatarStatus(status?: string | null): Historico["status"] {
  const s = String(status || "").toUpperCase();

  if (s === "CONCLUIDO" || s === "CONCLUÍDO") return "Concluído";
  if (s === "PROCESSANDO") return "Processando";

  return "Erro";
}

function formatarTipo(item: ImportacaoApi) {
  const origem = String(item.origem || "").toUpperCase();

  if (origem === "EXPORTACAO") {
    return "Exportação";
  }

  return "Importação";
}

function formatarData(data?: string | null) {
  if (!data) return "-";
  return new Date(data).toLocaleDateString("pt-BR");
}

function formatarHistorico(item: ImportacaoApi): Historico {
  return {
    id: String(item.id),
    arquivo: item.nomeArquivo || extrairNomeArquivo(item.caminho) || "Arquivo",
    cliente: nomeClienteHistorico(item.cliente),
    tipo: formatarTipo(item),
    data: formatarData(item.criadoEm),
    status: formatarStatus(item.status),
    url: montarUrlArquivo(item.caminho, item.nomeArquivo),
  };
}

export default function ArquivosPage() {
  const { carregandoAuth } = useAuth({
    perfilPermitido: "FUNCIONARIO",
  });

  const inputImportacaoRef = useRef<HTMLInputElement | null>(null);
  const inputExportacaoRef = useRef<HTMLInputElement | null>(null);

  const [arquivoImportacao, setArquivoImportacao] = useState<File | null>(null);
  const [arquivoExportacao, setArquivoExportacao] = useState<File | null>(null);
  const [clientesEncontrados, setClientesEncontrados] = useState<Cliente[]>([]);
  const [clienteSelecionado, setClienteSelecionado] = useState("");
  const [buscaCliente, setBuscaCliente] = useState("");
  const [buscandoClientes, setBuscandoClientes] = useState(false);
  const [mostrarClientes, setMostrarClientes] = useState(false);
  const [historico, setHistorico] = useState<Historico[]>([]);
  const [busca, setBusca] = useState("");

  useEffect(() => {
    if (carregandoAuth) return;

    carregarDados();
  }, [carregandoAuth]);

  async function carregarDados() {
    await carregarHistorico();
  }

  useEffect(() => {
    const termo = buscaCliente.trim();

    if (
      clienteSelecionado ||
      termo.length < TAMANHO_MINIMO_BUSCA_CLIENTE
    ) {
      setClientesEncontrados([]);
      setBuscandoClientes(false);
      return;
    }

    let consultaAtiva = true;
    const temporizador = window.setTimeout(async () => {
      try {
        setBuscandoClientes(true);
        const resultado = await apiFetch(
          `/clientes/busca?q=${encodeURIComponent(termo)}&limit=20`
        );

        if (consultaAtiva) {
          setClientesEncontrados(Array.isArray(resultado) ? resultado : []);
          setMostrarClientes(true);
        }
      } catch (error) {
        console.error("Erro ao pesquisar clientes:", error);
        if (consultaAtiva) setClientesEncontrados([]);
      } finally {
        if (consultaAtiva) setBuscandoClientes(false);
      }
    }, ATRASO_BUSCA_MS);

    return () => {
      consultaAtiva = false;
      window.clearTimeout(temporizador);
    };
  }, [buscaCliente, clienteSelecionado]);

  async function carregarHistorico() {
    try {
      const resposta = await apiFetch("/arquivos");

      const lista = Array.isArray(resposta)
        ? resposta.map(formatarHistorico)
        : [];

      setHistorico(lista);
    } catch (error) {
      console.error("Erro ao carregar histórico:", error);
      setHistorico([]);
      toast.error("Erro ao carregar histórico de arquivos.");
    }
  }

  async function abrirArquivo(item: Historico) {
    if (!item.url) {
      toast.warning("Este arquivo não possui visualização disponível.");
      return;
    }

    try {
      await abrirArquivoSeguro(item.url);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Erro ao abrir arquivo.");
    }
  }

  async function excluirHistorico(id: string) {
    const confirmar = window.confirm("Deseja realmente excluir este registro?");

    if (!confirmar) return;

    try {
      await apiFetch(`/arquivos/${id}`, {
        method: "DELETE",
      });

      toast.success("Registro excluído com sucesso.");
      await carregarHistorico();
    } catch (error) {
      console.error(error);
      toast.error("Erro ao excluir registro.");
    }
  }

  async function importarArquivo() {
    if (!arquivoImportacao) {
      toast.warning("Selecione um arquivo para importar.");
      return;
    }

    const toastId = toast.loading("Importando arquivo...");

    try {
      const formData = new FormData();

      formData.append("arquivo", arquivoImportacao);
      formData.append("tipo", "OUTROS");
      formData.append("origem", "IMPORTACAO");

      await apiFetch("/arquivos", {
        method: "POST",
        body: formData,
      });

      setArquivoImportacao(null);
      await carregarHistorico();

      toast.success("Arquivo importado com sucesso.", {
        id: toastId,
      });
    } catch (error) {
      console.error(error);

      toast.error("Erro ao importar arquivo.", {
        id: toastId,
      });
    }
  }

  async function enviarParaCliente() {
    if (!clienteSelecionado) {
      toast.warning("Selecione um cliente.");
      return;
    }

    if (!arquivoExportacao) {
      toast.warning("Selecione um arquivo para enviar ao cliente.");
      return;
    }

    const toastId = toast.loading("Enviando arquivo...");

    try {
      const formData = new FormData();

      formData.append("arquivo", arquivoExportacao);
      formData.append("clienteId", clienteSelecionado);

      await apiFetch("/arquivos/enviar-cliente", {
        method: "POST",
        body: formData,
      });

      setArquivoExportacao(null);
      setClienteSelecionado("");
      setBuscaCliente("");
      setClientesEncontrados([]);
      setMostrarClientes(false);
      await carregarHistorico();

      toast.success("Arquivo enviado para o cliente com sucesso.", {
        id: toastId,
      });
    } catch (error) {
      console.error(error);

      toast.error(
        error instanceof Error
          ? error.message
          : "Erro ao enviar arquivo.",
        {
          id: toastId,
        }
      );
    }
  }

  if (carregandoAuth) {
    return <AuthLoading />;
  }

  const historicoFiltrado = historico.filter((item) => {
    const termo = busca.toLowerCase();

    return (
      item.arquivo.toLowerCase().includes(termo) ||
      String(item.cliente || "").toLowerCase().includes(termo) ||
      item.tipo.toLowerCase().includes(termo) ||
      item.status.toLowerCase().includes(termo)
    );
  });

  const totalArquivos = historico.length;

  const totalImportacoes = historico.filter((item) =>
    item.tipo.toLowerCase().includes("importação")
  ).length;

  const totalExportacoes = historico.filter((item) =>
    item.tipo.toLowerCase().includes("exportação")
  ).length;

  const totalConcluidos = historico.filter(
    (item) => item.status === "Concluído"
  ).length;

  return (
    <>
      <Sidebar />

      <main className="ml-[260px] min-h-screen bg-[#F5F7FA] p-8 xl:p-12">
        <Header title="Arquivos" subtitle="Gestão de documentos e arquivos" />

        <section className="mb-8 grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-gray-500">
                  Total de arquivos
                </p>
                <h3 className="mt-2 text-3xl font-bold text-[#172E49]">
                  {totalArquivos}
                </h3>
              </div>

              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#172E49]/10 text-[#172E49]">
                <FileArchive size={24} />
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-blue-100 bg-blue-50 p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-blue-700">
                  Importações
                </p>
                <h3 className="mt-2 text-3xl font-bold text-blue-700">
                  {totalImportacoes}
                </h3>
              </div>

              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-blue-700 shadow-sm">
                <DownloadCloud size={24} />
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-[#172E49]/10 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-[#172E49]">
                  Exportações
                </p>
                <h3 className="mt-2 text-3xl font-bold text-[#172E49]">
                  {totalExportacoes}
                </h3>
              </div>

              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#172E49]/10 text-[#172E49]">
                <Send size={24} />
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-green-100 bg-green-50 p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-green-700">
                  Concluídos
                </p>
                <h3 className="mt-2 text-3xl font-bold text-green-700">
                  {totalConcluidos}
                </h3>
              </div>

              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-green-700 shadow-sm">
                <FileCheck2 size={24} />
              </div>
            </div>
          </div>
        </section>

        <section className="grid grid-cols-1 items-stretch gap-6 xl:grid-cols-2">
          <div className="flex h-full min-h-[460px] flex-col rounded-3xl border border-gray-100 bg-white p-6 shadow-sm">
            <div className="mb-5 flex items-start justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold text-[#172E49]">
                  Importação de arquivos
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  Importe arquivos do escritório para registrar no sistema.
                </p>
              </div>

              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-700">
                <UploadCloud size={24} />
              </div>
            </div>

            <div
              onClick={() => inputImportacaoRef.current?.click()}
              className="flex flex-1 cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed border-gray-300 bg-[#F5F7FA] p-6 text-center transition hover:border-[#172E49] hover:bg-white"
            >
              <UploadCloud size={34} className="mb-3 text-[#172E49]" />

              <p className="text-sm font-semibold text-gray-700">
                Arraste o arquivo ou clique para importar
              </p>

              <p className="mt-1 text-xs text-gray-400">
                CSV, XLSX, PDF, imagens ou documentos
              </p>

              {arquivoImportacao && (
                <p className="mt-4 rounded-full bg-[#172E49]/10 px-4 py-2 text-xs font-bold text-[#172E49]">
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
              className="mt-5 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#172E49] px-6 text-sm font-semibold text-white transition hover:bg-[#1F3F63]"
            >
              <DownloadCloud size={18} />
              Importar arquivo
            </button>
          </div>

          <div className="flex h-full min-h-[460px] flex-col rounded-3xl border border-gray-100 bg-white p-6 shadow-sm">
            <div className="mb-5 flex items-start justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold text-[#172E49]">
                  Exportação aos clientes
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  Envie arquivos para um cliente específico.
                </p>
              </div>

              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#172E49]/10 text-[#172E49]">
                <UsersRound size={24} />
              </div>
            </div>

            <label className="text-sm font-bold text-gray-700">Cliente</label>

            <div className="relative mt-2">
              <input
                value={buscaCliente}
                role="combobox"
                aria-autocomplete="list"
                aria-expanded={mostrarClientes}
                aria-controls="clientes-exportacao"
                autoComplete="off"
                placeholder="Digite ao menos 3 caracteres"
                onFocus={() => setMostrarClientes(true)}
                onBlur={() => window.setTimeout(() => setMostrarClientes(false), 150)}
                onChange={(e) => {
                  setBuscaCliente(e.target.value);
                  setClienteSelecionado("");
                  setMostrarClientes(true);
                }}
                className="h-12 w-full rounded-xl border border-gray-200 bg-[#F5F7FA] px-4 text-sm outline-none transition focus:border-[#172E49]"
              />

              {mostrarClientes && buscaCliente.trim().length >= 3 && !clienteSelecionado && (
                <div
                  id="clientes-exportacao"
                  role="listbox"
                  className="absolute z-20 mt-2 max-h-64 w-full overflow-y-auto rounded-xl border border-gray-200 bg-white p-2 shadow-lg"
                >
                  {buscandoClientes ? (
                    <p className="px-3 py-3 text-sm text-gray-500">Buscando clientes...</p>
                  ) : clientesEncontrados.length === 0 ? (
                    <p className="px-3 py-3 text-sm text-gray-500">Nenhum cliente encontrado.</p>
                  ) : (
                    clientesEncontrados.map((cliente) => (
                      <button
                        key={cliente.id}
                        type="button"
                        role="option"
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => {
                          setClienteSelecionado(String(cliente.id));
                          setBuscaCliente(nomeCliente(cliente));
                          setClientesEncontrados([]);
                          setMostrarClientes(false);
                        }}
                        className="block w-full rounded-lg px-3 py-3 text-left text-sm font-semibold text-gray-700 hover:bg-[#172E49]/10 hover:text-[#172E49]"
                      >
                        {nomeCliente(cliente)}
                      </button>
                    ))
                  )}
                </div>
              )}
            </div>

            <div
              onClick={() => inputExportacaoRef.current?.click()}
              className="mt-5 flex flex-1 cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed border-gray-300 bg-[#F5F7FA] p-6 text-center transition hover:border-[#172E49] hover:bg-white"
            >
              <FolderOpen size={30} className="mb-3 text-[#172E49]" />

              <p className="text-sm font-semibold text-gray-700">
                Clique para selecionar o arquivo
              </p>

              <p className="mt-1 text-xs text-gray-400">
                Escolha o arquivo que será disponibilizado ao cliente.
              </p>

              {arquivoExportacao && (
                <p className="mt-4 rounded-full bg-[#172E49]/10 px-4 py-2 text-xs font-bold text-[#172E49]">
                  {arquivoExportacao.name}
                </p>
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
              className="mt-5 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#172E49] px-6 text-sm font-semibold text-white transition hover:bg-[#1F3F63]"
            >
              <Send size={18} />
              Enviar para cliente
            </button>
          </div>
        </section>

        <section className="mt-8 rounded-3xl border border-gray-100 bg-white p-6 shadow-sm">
          <div className="mb-6 flex flex-col gap-4 border-b border-gray-100 pb-5 xl:flex-row xl:items-center xl:justify-between">
            <div>
              <h2 className="text-xl font-bold text-[#172E49]">
                Histórico de movimentações
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                Acompanhe arquivos importados e enviados aos clientes.
              </p>
            </div>

            <div className="relative w-full xl:max-w-md">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <input
                value={busca}
                onChange={(e) => setBusca(e.target.value)}
                placeholder="Buscar por arquivo, cliente, tipo ou status..."
                className="h-11 w-full rounded-xl border border-gray-200 bg-[#F5F7FA] pl-10 pr-4 text-sm outline-none transition focus:border-[#172E49]"
              />
            </div>
          </div>

          <div className="mb-5 flex items-center gap-2 text-xs font-bold text-[#172E49]">
            <FileClock size={15} />
            {historicoFiltrado.length} movimentação
            {historicoFiltrado.length === 1 ? "" : "ões"} encontrada
            {historicoFiltrado.length === 1 ? "" : "s"}
          </div>

          <div className="overflow-hidden rounded-2xl border border-gray-100">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#F5F7FA]">
                <tr className="text-gray-600">
                  <th className="px-5 py-4">Arquivo</th>
                  <th className="px-5 py-4">Cliente</th>
                  <th className="px-5 py-4">Tipo</th>
                  <th className="px-5 py-4">Data</th>
                  <th className="px-5 py-4 text-center">Status</th>
                  <th className="px-5 py-4 text-center">Ações</th>
                </tr>
              </thead>

              <tbody>
                {historicoFiltrado.length === 0 ? (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-5 py-10 text-center text-gray-500"
                    >
                      Nenhuma movimentação encontrada.
                    </td>
                  </tr>
                ) : (
                  historicoFiltrado.map((item) => (
                    <tr
                      key={item.id}
                      className="border-t border-gray-100 transition hover:bg-[#F5F7FA]"
                    >
                      <td className="px-5 py-4 font-semibold text-gray-800">
                        {item.arquivo}
                      </td>

                      <td className="px-5 py-4 text-gray-600">
                        {item.cliente || "-"}
                      </td>

                      <td className="px-5 py-4 text-gray-600">{item.tipo}</td>

                      <td className="px-5 py-4 text-gray-600">{item.data}</td>

                      <td className="px-5 py-4 text-center">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-bold ${corStatus(
                            item.status
                          )}`}
                        >
                          {item.status}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex justify-center gap-2">
                          <button
                            type="button"
                            onClick={() => abrirArquivo(item)}
                            aria-label="Abrir arquivo"
                            title="Abrir"
                            className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#172E49]/10 text-[#172E49] transition hover:bg-[#172E49] hover:text-white"
                          >
                            <Eye size={16} />
                          </button>

                          <button
                            type="button"
                            onClick={() => excluirHistorico(item.id)}
                            aria-label="Excluir arquivo"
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
      </main>
    </>
  );
}
