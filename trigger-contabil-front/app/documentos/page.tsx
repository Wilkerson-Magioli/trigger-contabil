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

import {
  CalendarDays,
  CheckCircle2,
  Edit3,
  Eye,
  FileText,
  FolderOpen,
  Plus,
  Search,
  Send,
  Trash2,
  UploadCloud,
  X,
} from "lucide-react";

import { toast } from "sonner";

import { Sidebar } from "../../components/Sidebar";
import { Header } from "../../components/Header";
import { apiFetch } from "../../services/api";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000";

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
  criadoEm?: string | null;
  clienteId: number;
  cliente?: Cliente | null;
};

export default function DocumentosPage() {
  const [documentos, setDocumentos] = useState<Documento[]>([]);
  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [editando, setEditando] = useState<Documento | null>(null);

  const [nome, setNome] = useState("");
  const [clienteId, setClienteId] = useState("");
  const [buscaCliente, setBuscaCliente] = useState("");
  const [clientesEncontrados, setClientesEncontrados] = useState<Cliente[]>([]);
  const [buscandoClientes, setBuscandoClientes] = useState(false);
  const [mostrarClientes, setMostrarClientes] = useState(false);
  const [clienteEmFoco, setClienteEmFoco] = useState(-1);
  const [tipo, setTipo] = useState("ENVIADO_PARA_CLIENTE");
  const [status, setStatus] = useState("PENDENTE");
  const [vencimento, setVencimento] = useState("");
  const [arquivo, setArquivo] = useState<File | null>(null);

  const [busca, setBusca] = useState("");
  const [carregando, setCarregando] = useState(true);

  async function carregarDados() {
    try {
      setCarregando(true);

      const docs = await apiFetch("/documentos");
      setDocumentos(Array.isArray(docs) ? docs : []);
    } catch (error) {
      console.error(error);
      setDocumentos([]);
      toast.error("Erro ao carregar documentos.");
    }

    setCarregando(false);
  }

  useEffect(() => {
    carregarDados();
  }, []);

  useEffect(() => {
    const termo = buscaCliente.trim();

    if (!mostrarFormulario || clienteId || termo.length < 2) {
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
          setClienteEmFoco(-1);
          setMostrarClientes(true);
        }
      } catch (error) {
        console.error(error);

        if (consultaAtiva) {
          setClientesEncontrados([]);
          toast.error("Erro ao pesquisar clientes.");
        }
      } finally {
        if (consultaAtiva) {
          setBuscandoClientes(false);
        }
      }
    }, 300);

    return () => {
      consultaAtiva = false;
      window.clearTimeout(temporizador);
    };
  }, [buscaCliente, clienteId, mostrarFormulario]);

  function contarPorStatus(statusAlvo: string) {
    return documentos.filter(
      (doc) => String(doc.status).toUpperCase() === statusAlvo
    ).length;
  }

  function contarPorTipo(tipoAlvo: string) {
    return documentos.filter(
      (doc) => String(doc.tipo || "INTERNO").toUpperCase() === tipoAlvo
    ).length;
  }

  const totalDocumentos = documentos.length;
  const pendentes = contarPorStatus("PENDENTE");
  const enviados = contarPorStatus("ENVIADO");
  const atrasados = contarPorStatus("ATRASADO");
  const analisados = contarPorStatus("ANALISADO");
  const aprovados = contarPorStatus("APROVADO");
  const recusados = contarPorStatus("RECUSADO");

  const cardsStatus = [
    {
      titulo: "Total",
      valor: totalDocumentos,
      corTexto: "text-[#172E49]",
      corFundo: "bg-white",
      corBorda: "border-gray-100",
      icone: <FileText size={22} />,
    },
    {
      titulo: "Pendentes",
      valor: pendentes,
      corTexto: "text-yellow-700",
      corFundo: "bg-yellow-50",
      corBorda: "border-yellow-100",
      icone: <CalendarDays size={22} />,
    },
    {
      titulo: "Enviados",
      valor: enviados,
      corTexto: "text-blue-700",
      corFundo: "bg-blue-50",
      corBorda: "border-blue-100",
      icone: <Send size={22} />,
    },
    {
      titulo: "Atrasados",
      valor: atrasados,
      corTexto: "text-red-700",
      corFundo: "bg-red-50",
      corBorda: "border-red-100",
      icone: <FolderOpen size={22} />,
    },
    {
      titulo: "Analisados",
      valor: analisados,
      corTexto: "text-purple-700",
      corFundo: "bg-purple-50",
      corBorda: "border-purple-100",
      icone: <Eye size={22} />,
    },
    {
      titulo: "Aprovados",
      valor: aprovados,
      corTexto: "text-green-700",
      corFundo: "bg-green-50",
      corBorda: "border-green-100",
      icone: <CheckCircle2 size={22} />,
    },
    {
      titulo: "Recusados",
      valor: recusados,
      corTexto: "text-rose-700",
      corFundo: "bg-rose-50",
      corBorda: "border-rose-100",
      icone: <X size={22} />,
    },
  ];

  const dadosStatus = [
    { nome: "Pendente", valor: pendentes, cor: "#EAB308" },
    { nome: "Enviado", valor: enviados, cor: "#2563EB" },
    { nome: "Atrasado", valor: atrasados, cor: "#DC2626" },
    { nome: "Analisado", valor: analisados, cor: "#7C3AED" },
    { nome: "Aprovado", valor: aprovados, cor: "#16A34A" },
    { nome: "Recusado", valor: recusados, cor: "#BE123C" },
  ].filter((item) => item.valor > 0);

  const dadosTipo = [
    {
      nome: "Para cliente",
      valor: contarPorTipo("ENVIADO_PARA_CLIENTE"),
      cor: "#172E49",
    },
    {
      nome: "Pelo cliente",
      valor: contarPorTipo("ENVIADO_PELO_CLIENTE"),
      cor: "#1F3F63",
    },
    {
      nome: "Interno",
      valor: contarPorTipo("INTERNO"),
      cor: "#6B7280",
    },
  ];

  function nomeCliente(cliente?: Cliente | null, clienteId?: number) {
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
    setBuscaCliente("");
    setClientesEncontrados([]);
    setMostrarClientes(false);
    setClienteEmFoco(-1);
    setTipo("ENVIADO_PARA_CLIENTE");
    setStatus("PENDENTE");
    setVencimento("");
    setArquivo(null);
    setMostrarFormulario(true);
  }

  function abrirEditar(documento: Documento) {
    setEditando(documento);
    setNome(documento.nome || "");
    setClienteId(String(documento.clienteId || ""));
    setBuscaCliente(nomeCliente(documento.cliente, documento.clienteId));
    setClientesEncontrados([]);
    setMostrarClientes(false);
    setClienteEmFoco(-1);

    const tipoAtual =
      documento.tipo === "ENVIADO_PELO_CLIENTE"
        ? "INTERNO"
        : documento.tipo || "ENVIADO_PARA_CLIENTE";

    setTipo(tipoAtual);
    setStatus(documento.status || "PENDENTE");
    setVencimento(
      documento.vencimento ? documento.vencimento.substring(0, 10) : ""
    );
    setArquivo(null);
    setMostrarFormulario(true);
  }

  function fecharFormulario() {
    setMostrarFormulario(false);
    setEditando(null);
    setArquivo(null);
    setClientesEncontrados([]);
    setMostrarClientes(false);
    setClienteEmFoco(-1);
  }

  function selecionarCliente(cliente: Cliente) {
    setClienteId(String(cliente.id));
    setBuscaCliente(nomeCliente(cliente));
    setClientesEncontrados([]);
    setMostrarClientes(false);
    setClienteEmFoco(-1);
  }

  function alterarBuscaCliente(valor: string) {
    setBuscaCliente(valor);
    setClienteId("");
    setMostrarClientes(true);
    setClienteEmFoco(-1);
  }

  function navegarResultadosCliente(e: React.KeyboardEvent<HTMLInputElement>) {
    if (!mostrarClientes || clientesEncontrados.length === 0) return;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setClienteEmFoco((atual) =>
        atual >= clientesEncontrados.length - 1 ? 0 : atual + 1
      );
    }

    if (e.key === "ArrowUp") {
      e.preventDefault();
      setClienteEmFoco((atual) =>
        atual <= 0 ? clientesEncontrados.length - 1 : atual - 1
      );
    }

    if (e.key === "Enter" && clienteEmFoco >= 0) {
      e.preventDefault();
      selecionarCliente(clientesEncontrados[clienteEmFoco]);
    }

    if (e.key === "Escape") {
      setMostrarClientes(false);
      setClienteEmFoco(-1);
    }
  }

  async function salvarDocumento(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!clienteId) {
      toast.warning("Selecione um cliente nos resultados da busca.");
      return;
    }

    const toastId = toast.loading(
      editando ? "Atualizando documento..." : "Enviando documento..."
    );

    try {
      if (editando && !arquivo) {
        await apiFetch(`/documentos/${editando.id}`, {
          method: "PUT",
          body: JSON.stringify({
            nome,
            clienteId: Number(clienteId),
            tipo,
            status,
            vencimento: vencimento || undefined,
          }),
        });
      } else {
        const token = localStorage.getItem("token");
        const formData = new FormData();

        formData.append("nome", nome);
        formData.append("clienteId", clienteId);
        formData.append("tipo", tipo);
        formData.append("status", status);

        if (vencimento) {
          formData.append("vencimento", vencimento);
        }

        if (arquivo) {
          formData.append("arquivo", arquivo);
        }

        const endpoint = editando
          ? `${API_URL}/documentos/${editando.id}`
          : `${API_URL}/documentos`;

        const response = await fetch(endpoint, {
          method: editando ? "PUT" : "POST",
          headers: {
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
          body: formData,
        });

        const data = await response.json().catch(() => null);

        if (!response.ok) {
          throw new Error(data?.erro || "Erro ao salvar documento.");
        }
      }

      toast.success(
        editando
          ? "Documento atualizado com sucesso."
          : "Documento enviado com sucesso.",
        { id: toastId }
      );

      setMostrarFormulario(false);
      setEditando(null);
      setNome("");
      setClienteId("");
      setBuscaCliente("");
      setClientesEncontrados([]);
      setMostrarClientes(false);
      setClienteEmFoco(-1);
      setTipo("ENVIADO_PARA_CLIENTE");
      setStatus("PENDENTE");
      setVencimento("");
      setArquivo(null);

      await carregarDados();
    } catch (error) {
      console.error(error);

      toast.error(
        editando ? "Erro ao atualizar documento." : "Erro ao enviar documento.",
        { id: toastId }
      );
    }
  }

  async function excluirDocumento(id: number) {
    const confirmou = window.confirm("Deseja excluir este documento?");

    if (!confirmou) return;

    try {
      await apiFetch(`/documentos/${id}`, {
        method: "DELETE",
      });

      toast.success("Documento excluído com sucesso.");
      await carregarDados();
    } catch (error) {
      console.error(error);
      toast.error("Erro ao excluir documento.");
    }
  }

  function statusClasse(statusDocumento: string) {
    const s = statusDocumento.toUpperCase();

    if (s === "PENDENTE") return "bg-yellow-100 text-yellow-700";
    if (s === "ENVIADO") return "bg-blue-100 text-blue-700";
    if (s === "ATRASADO") return "bg-red-100 text-red-700";
    if (s === "ANALISADO") return "bg-purple-100 text-purple-700";
    if (s === "APROVADO") return "bg-green-100 text-green-700";
    if (s === "RECUSADO") return "bg-rose-100 text-rose-700";

    return "bg-[#172E49]/10 text-[#172E49]";
  }

  function formatarStatus(statusDocumento: string) {
    return statusDocumento
      .replaceAll("_", " ")
      .toLowerCase()
      .replace(/\b\w/g, (letra) => letra.toUpperCase());
  }

  function formatarTipo(tipoDocumento?: string | null) {
    const t = String(tipoDocumento || "INTERNO").toUpperCase();

    if (t === "ENVIADO_PARA_CLIENTE") return "Para cliente";
    if (t === "ENVIADO_PELO_CLIENTE") return "Pelo cliente";
    return "Interno";
  }

  function formatarData(data?: string | null) {
    if (!data) return "-";

    return data.substring(0, 10).split("-").reverse().join("/");
  }

  function linkArquivo(documento: Documento) {
    const caminho = documento.caminho || documento.arquivo || "";

    if (!caminho) return "#";

    const caminhoNormalizado = caminho.replaceAll("\\", "/");

    const arquivoFinal = caminhoNormalizado.includes("/uploads/")
      ? caminhoNormalizado.split("/uploads/").pop()
      : caminhoNormalizado.includes("uploads/")
      ? caminhoNormalizado.split("uploads/").pop()
      : caminhoNormalizado.split("/").pop();

    if (!arquivoFinal) return "#";

    return `${API_URL}/uploads/${arquivoFinal
      .split("/")
      .map((parte) => encodeURIComponent(parte))
      .join("/")}`;
  }

  const documentosFiltrados = documentos.filter((doc) => {
    const termo = busca.toLowerCase();

    return (
      doc.nome.toLowerCase().includes(termo) ||
      nomeCliente(doc.cliente, doc.clienteId).toLowerCase().includes(termo) ||
      formatarStatus(doc.status).toLowerCase().includes(termo) ||
      formatarTipo(doc.tipo).toLowerCase().includes(termo)
    );
  });

  return (
    <>
      <Sidebar />

      <main className="ml-[260px] min-h-screen bg-[#F5F7FA] p-8 xl:p-12">
        <Header
          title="Documentos"
          subtitle="Gestão de documentos dos clientes"
        />

        <section className="mb-8 grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-7">
          {cardsStatus.map((card) => (
            <div
              key={card.titulo}
              className={`rounded-2xl border ${card.corBorda} ${card.corFundo} p-5 shadow-sm`}
            >
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className={`text-sm font-semibold ${card.corTexto}`}>
                    {card.titulo}
                  </p>

                  <h3 className={`mt-2 text-3xl font-bold ${card.corTexto}`}>
                    {card.valor}
                  </h3>
                </div>

                <div
                  className={`flex h-11 w-11 items-center justify-center rounded-2xl bg-white ${card.corTexto} shadow-sm`}
                >
                  {card.icone}
                </div>
              </div>
            </div>
          ))}
        </section>

        {!mostrarFormulario ? (
          <>
            <section className="rounded-3xl border border-gray-100 bg-white p-6 shadow-sm">
              <div className="mb-6 flex flex-col gap-4 border-b border-gray-100 pb-5 xl:flex-row xl:items-center xl:justify-between">
                <div>
                  <h2 className="text-xl font-bold text-[#172E49]">
                    Lista de documentos
                  </h2>
                  <p className="mt-1 text-sm text-gray-500">
                    Consulte, envie, edite e acompanhe os documentos dos
                    clientes.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={abrirNovoDocumento}
                  className="flex items-center justify-center gap-2 rounded-xl bg-[#172E49] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#1F3F63]"
                >
                  <Plus size={18} />
                  Novo documento
                </button>
              </div>

              <div className="mb-5 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                <div className="relative w-full md:max-w-md">
                  <Search
                    size={18}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                  />

                  <input
                    value={busca}
                    onChange={(e) => setBusca(e.target.value)}
                    placeholder="Buscar por cliente, documento, status ou tipo..."
                    className="h-11 w-full rounded-xl border border-gray-200 bg-[#F5F7FA] pl-10 pr-4 text-sm outline-none transition focus:border-[#172E49]"
                  />
                </div>

                <span className="rounded-full bg-[#172E49]/10 px-4 py-2 text-xs font-bold text-[#172E49]">
                  {documentosFiltrados.length} resultado
                  {documentosFiltrados.length === 1 ? "" : "s"}
                </span>
              </div>

              <div className="overflow-hidden rounded-2xl border border-gray-100">
                <table className="w-full text-left text-sm">
                  <thead className="bg-[#F5F7FA]">
                    <tr className="text-gray-600">
                      <th className="px-5 py-4">Cliente</th>
                      <th className="px-5 py-4">Documento</th>
                      <th className="px-5 py-4">Tipo</th>
                      <th className="px-5 py-4 text-center">Status</th>
                      <th className="px-5 py-4">Data de envio</th>
                      <th className="px-5 py-4 text-center">Ações</th>
                    </tr>
                  </thead>

                  <tbody>
                    {carregando ? (
                      <tr>
                        <td
                          colSpan={6}
                          className="px-5 py-10 text-center text-gray-500"
                        >
                          Carregando documentos...
                        </td>
                      </tr>
                    ) : documentosFiltrados.length === 0 ? (
                      <tr>
                        <td
                          colSpan={6}
                          className="px-5 py-10 text-center text-gray-500"
                        >
                          Nenhum documento encontrado.
                        </td>
                      </tr>
                    ) : (
                      documentosFiltrados.map((doc) => (
                        <tr
                          key={doc.id}
                          className="border-t border-gray-100 transition hover:bg-[#F5F7FA]"
                        >
                          <td className="px-5 py-4 font-semibold text-gray-800">
                            {nomeCliente(doc.cliente, doc.clienteId)}
                          </td>

                          <td className="px-5 py-4 text-gray-600">
                            {doc.nome}
                          </td>

                          <td className="px-5 py-4 text-gray-600">
                            {formatarTipo(doc.tipo)}
                          </td>

                          <td className="px-5 py-4 text-center">
                            <span
                              className={`rounded-full px-3 py-1 text-xs font-bold ${statusClasse(
                                doc.status
                              )}`}
                            >
                              {formatarStatus(doc.status)}
                            </span>
                          </td>

                          <td className="px-5 py-4 text-gray-600">
                            {formatarData(doc.criadoEm)}
                          </td>

                          <td className="px-5 py-4">
                            <div className="flex justify-center gap-2">
                              <button
                                type="button"
                                onClick={() => abrirEditar(doc)}
                                aria-label="Editar documento"
                                title="Editar"
                                className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#172E49]/10 text-[#172E49] transition hover:bg-[#172E49] hover:text-white"
                              >
                                <Edit3 size={16} />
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

                              <a
                                href={linkArquivo(doc)}
                                target="_blank"
                                rel="noreferrer"
                                aria-label="Abrir documento"
                                title="Abrir"
                                className="flex h-9 w-9 items-center justify-center rounded-lg bg-green-50 text-green-700 transition hover:bg-green-600 hover:text-white"
                              >
                                <Eye size={16} />
                              </a>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </section>

            <section className="mt-8 grid grid-cols-1 gap-6 xl:grid-cols-2">
              <div className="rounded-3xl border border-gray-100 bg-white p-6 shadow-sm">
                <h2 className="mb-2 text-lg font-bold text-[#172E49]">
                  Documentos por status
                </h2>

                <p className="mb-4 text-sm text-gray-500">
                  Distribuição dos documentos cadastrados no sistema.
                </p>

                <div className="h-[300px]">
                  {dadosStatus.length === 0 ? (
                    <div className="flex h-full items-center justify-center text-sm text-gray-500">
                      Nenhum dado disponível para o gráfico.
                    </div>
                  ) : (
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={dadosStatus}
                          dataKey="valor"
                          nameKey="nome"
                          cx="50%"
                          cy="50%"
                          outerRadius={95}
                          label={({ name, value }) => `${name}: ${value}`}
                        >
                          {dadosStatus.map((item) => (
                            <Cell key={item.nome} fill={item.cor} />
                          ))}
                        </Pie>

                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  )}
                </div>
              </div>

              <div className="rounded-3xl border border-gray-100 bg-white p-6 shadow-sm">
                <h2 className="mb-2 text-lg font-bold text-[#172E49]">
                  Documentos por tipo
                </h2>

                <p className="mb-4 text-sm text-gray-500">
                  Comparativo entre documentos internos, enviados e recebidos.
                </p>

                <div className="h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={dadosTipo}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="nome" />
                      <YAxis allowDecimals={false} />
                      <Tooltip />

                      <Bar dataKey="valor" radius={[8, 8, 0, 0]}>
                        {dadosTipo.map((item) => (
                          <Cell key={item.nome} fill={item.cor} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </section>
          </>
        ) : (
          <form
            onSubmit={salvarDocumento}
            className="mx-auto max-w-[820px] rounded-3xl border border-gray-100 bg-white p-6 shadow-sm"
          >
            <div className="mb-6 flex items-center justify-between border-b border-gray-100 pb-5">
              <div>
                <h2 className="text-xl font-bold text-[#172E49]">
                  {editando ? "Editar documento" : "Novo documento"}
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  Preencha os dados e envie o arquivo do documento.
                </p>
              </div>

              <button
                type="button"
                onClick={fecharFormulario}
                className="flex items-center gap-2 rounded-xl border border-gray-200 px-4 py-2 text-sm font-semibold text-gray-600 transition hover:bg-[#F5F7FA]"
              >
                <X size={16} />
                Voltar
              </button>
            </div>

            <label className="text-sm font-bold text-gray-700">Cliente</label>

            <div className="relative mb-4 mt-2">
              <Search
                size={18}
                className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <input
                type="text"
                role="combobox"
                aria-autocomplete="list"
                aria-expanded={mostrarClientes}
                aria-controls="resultados-clientes"
                value={buscaCliente}
                onChange={(e) => alterarBuscaCliente(e.target.value)}
                onKeyDown={navegarResultadosCliente}
                onFocus={() => setMostrarClientes(true)}
                onBlur={() => {
                  window.setTimeout(() => setMostrarClientes(false), 150);
                }}
                placeholder="Digite ao menos 2 caracteres para buscar"
                autoComplete="off"
                className="w-full rounded-xl border border-gray-200 bg-[#F5F7FA] py-3 pl-11 pr-4 text-sm outline-none transition focus:border-[#172E49]"
                required
              />

              {mostrarClientes && buscaCliente.trim().length >= 2 && !clienteId && (
                <div
                  id="resultados-clientes"
                  role="listbox"
                  className="absolute z-20 mt-2 max-h-64 w-full overflow-y-auto rounded-xl border border-gray-200 bg-white p-2 shadow-lg"
                >
                  {buscandoClientes ? (
                    <p className="px-3 py-3 text-sm text-gray-500">
                      Buscando clientes...
                    </p>
                  ) : clientesEncontrados.length === 0 ? (
                    <p className="px-3 py-3 text-sm text-gray-500">
                      Nenhum cliente encontrado.
                    </p>
                  ) : (
                    clientesEncontrados.map((cliente) => (
                      <button
                        key={cliente.id}
                        type="button"
                        role="option"
                        aria-selected={clienteEmFoco === clientesEncontrados.indexOf(cliente)}
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => selecionarCliente(cliente)}
                        className={`block w-full rounded-lg px-3 py-3 text-left text-sm font-semibold text-gray-700 transition hover:bg-[#172E49]/10 hover:text-[#172E49] focus:bg-[#172E49]/10 focus:outline-none ${
                          clienteEmFoco === clientesEncontrados.indexOf(cliente)
                            ? "bg-[#172E49]/10 text-[#172E49]"
                            : ""
                        }`}
                      >
                        {nomeCliente(cliente)}
                      </button>
                    ))
                  )}
                </div>
              )}

              <input type="hidden" name="clienteId" value={clienteId} required />
            </div>

            <label className="text-sm font-bold text-gray-700">
              Nome do documento
            </label>

            <input
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              className="mb-4 mt-2 w-full rounded-xl border border-gray-200 bg-[#F5F7FA] px-4 py-3 text-sm outline-none transition focus:border-[#172E49]"
              required
            />

            <label className="text-sm font-bold text-gray-700">Tipo</label>

            <select
              value={tipo}
              onChange={(e) => setTipo(e.target.value)}
              className="mb-4 mt-2 w-full rounded-xl border border-gray-200 bg-[#F5F7FA] px-4 py-3 text-sm outline-none transition focus:border-[#172E49]"
            >
              <option value="ENVIADO_PARA_CLIENTE">
                Enviado para cliente
              </option>

              <option value="INTERNO">Interno</option>
            </select>

            <label className="text-sm font-bold text-gray-700">Status</label>

            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="mb-4 mt-2 w-full rounded-xl border border-gray-200 bg-[#F5F7FA] px-4 py-3 text-sm outline-none transition focus:border-[#172E49]"
            >
              <option value="PENDENTE">Pendente</option>
              <option value="ENVIADO">Enviado</option>
              <option value="ATRASADO">Atrasado</option>
              <option value="ANALISADO">Analisado</option>
              <option value="APROVADO">Aprovado</option>
              <option value="RECUSADO">Recusado</option>
            </select>

            <label className="text-sm font-bold text-gray-700">
              Vencimento
            </label>

            <input
              type="date"
              value={vencimento}
              onChange={(e) => setVencimento(e.target.value)}
              className="mb-4 mt-2 w-full rounded-xl border border-gray-200 bg-[#F5F7FA] px-4 py-3 text-sm outline-none transition focus:border-[#172E49]"
            />

            <label className="text-sm font-bold text-gray-700">Arquivo</label>

            <label className="mb-5 mt-2 flex cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed border-gray-300 bg-[#F5F7FA] px-4 py-8 text-center transition hover:border-[#172E49] hover:bg-white">
              <UploadCloud size={32} className="mb-3 text-[#172E49]" />

              <span className="text-sm font-semibold text-gray-700">
                {arquivo ? arquivo.name : "Clique para selecionar um arquivo"}
              </span>

              <span className="mt-1 text-xs text-gray-400">
                PDF, imagem ou documento do cliente
              </span>

              <input
                type="file"
                onChange={(e) => setArquivo(e.target.files?.[0] || null)}
                className="hidden"
              />
            </label>

            <button
              type="submit"
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#172E49] py-3 font-semibold text-white transition hover:bg-[#1F3F63]"
            >
              {editando ? <CheckCircle2 size={18} /> : <Send size={18} />}
              {editando ? "Atualizar documento" : "Enviar documento"}
            </button>
          </form>
        )}
      </main>
    </>
  );
}
