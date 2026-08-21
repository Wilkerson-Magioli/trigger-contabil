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
  CheckCircle2,
  Edit3,
  FileText,
  Filter,
  Megaphone,
  Plus,
  Search,
  Send,
  Trash2,
  UsersRound,
  X,
} from "lucide-react";

import { toast } from "sonner";

import { Sidebar } from "../../components/Sidebar";
import { Header } from "../../components/Header";
import { AuthLoading } from "../../components/AuthLoading";
import { useAuth } from "../../hooks/useAuth";
import { apiFetch } from "../../services/api";

type PublicoComunicado =
  | "TODOS_CLIENTES"
  | "PESSOA_FISICA"
  | "EMPRESAS";

type StatusComunicado = "RASCUNHO" | "ENVIADO";

type Comunicado = {
  id: number;
  titulo: string;
  mensagem?: string;
  conteudo?: string;
  publico: PublicoComunicado | string;
  status: StatusComunicado | string;
  criadoEm?: string;
  enviadoEm?: string | null;
  dataEnvio?: string | null;
};

function formatarPublico(publico: string) {
  if (publico === "TODOS_CLIENTES") return "Todos clientes";
  if (publico === "PESSOA_FISICA") return "Pessoa Física";
  if (publico === "EMPRESAS") return "Empresas";
  return publico;
}

function formatarStatus(status: string) {
  if (status === "ENVIADO") return "Enviado";
  if (status === "RASCUNHO") return "Rascunho";
  return status;
}

function formatarData(data?: string | null) {
  if (!data) return "-";
  return new Date(data).toLocaleDateString("pt-BR");
}

function corStatus(status: string) {
  return status === "ENVIADO"
    ? "bg-green-100 text-green-700"
    : "bg-blue-100 text-blue-700";
}

export default function ComunicadosPage() {
  const { carregandoAuth } = useAuth({
    perfilPermitido: "FUNCIONARIO",
    permissao: "COMUNICADOS",
  });
  const [comunicados, setComunicados] = useState<Comunicado[]>([]);
  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [editando, setEditando] = useState<Comunicado | null>(null);
  const [carregando, setCarregando] = useState(true);

  const [busca, setBusca] = useState("");
  const [filtroPublico, setFiltroPublico] = useState("TODOS");
  const [filtroStatus, setFiltroStatus] = useState("TODOS");

  const [titulo, setTitulo] = useState("");
  const [mensagem, setMensagem] = useState("");
  const [publico, setPublico] =
    useState<PublicoComunicado>("TODOS_CLIENTES");
  const [status, setStatus] = useState<StatusComunicado>("RASCUNHO");

  async function carregarComunicados() {
    try {
      setCarregando(true);

      const data = await apiFetch("/comunicados");

      setComunicados(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error(error);
      setComunicados([]);
      toast.error("Erro ao carregar comunicados.");
    } finally {
      setCarregando(false);
    }
  }

  useEffect(() => {
    if (!carregandoAuth) carregarComunicados();
  }, [carregandoAuth]);

  function limparFormulario() {
    setTitulo("");
    setMensagem("");
    setPublico("TODOS_CLIENTES");
    setStatus("RASCUNHO");
    setEditando(null);
  }

  function abrirNovo() {
    limparFormulario();
    setMostrarFormulario(true);
  }

  function abrirEditar(comunicado: Comunicado) {
    setEditando(comunicado);
    setTitulo(comunicado.titulo || "");
    setMensagem(comunicado.mensagem || comunicado.conteudo || "");
    setPublico((comunicado.publico as PublicoComunicado) || "TODOS_CLIENTES");
    setStatus((comunicado.status as StatusComunicado) || "RASCUNHO");
    setMostrarFormulario(true);
  }

  function fecharFormulario() {
    setMostrarFormulario(false);
    limparFormulario();
  }

  async function salvarComunicado(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!titulo.trim() || !mensagem.trim()) {
      toast.warning("Informe o título e a mensagem do comunicado.");
      return;
    }

    const toastId = toast.loading(
      editando ? "Atualizando comunicado..." : "Criando comunicado..."
    );

    try {
      const body = {
        titulo,
        mensagem,
        conteudo: mensagem,
        publico,
        status,
      };

      if (editando) {
        await apiFetch(`/comunicados/${editando.id}`, {
          method: "PUT",
          body: JSON.stringify(body),
        });

        toast.success("Comunicado atualizado com sucesso.", {
          id: toastId,
        });
      } else {
        await apiFetch("/comunicados", {
          method: "POST",
          body: JSON.stringify(body),
        });

        toast.success("Comunicado criado com sucesso.", {
          id: toastId,
        });
      }

      setMostrarFormulario(false);
      limparFormulario();
      await carregarComunicados();
    } catch (error) {
      console.error(error);

      toast.error(
        editando
          ? "Erro ao atualizar comunicado."
          : "Erro ao criar comunicado.",
        { id: toastId }
      );
    }
  }

  async function enviarComunicado(comunicado: Comunicado) {
    const confirmou = window.confirm(
      `Deseja enviar o comunicado "${comunicado.titulo}" para ${formatarPublico(
        comunicado.publico
      )}?`
    );

    if (!confirmou) return;

    const toastId = toast.loading("Enviando comunicado...");

    try {
      await apiFetch(`/comunicados/${comunicado.id}/enviar`, {
        method: "POST",
      });

      toast.success("Comunicado enviado e notificação registrada.", {
        id: toastId,
      });

      await carregarComunicados();
    } catch (error) {
      console.error(error);

      toast.error("Erro ao enviar comunicado.", {
        id: toastId,
      });
    }
  }

  async function excluirComunicado(id: number) {
    const confirmou = window.confirm("Deseja excluir este comunicado?");
    if (!confirmou) return;

    try {
      await apiFetch(`/comunicados/${id}`, {
        method: "DELETE",
      });

      toast.success("Comunicado excluído com sucesso.");
      await carregarComunicados();
    } catch (error) {
      console.error(error);
      toast.error("Erro ao excluir comunicado.");
    }
  }

  const comunicadosFiltrados = comunicados.filter((item) => {
    const termo = busca.toLowerCase();

    const correspondeBusca =
      item.titulo.toLowerCase().includes(termo) ||
      String(item.mensagem || item.conteudo || "")
        .toLowerCase()
        .includes(termo) ||
      formatarPublico(item.publico).toLowerCase().includes(termo) ||
      formatarStatus(item.status).toLowerCase().includes(termo);

    const correspondePublico =
      filtroPublico === "TODOS" || item.publico === filtroPublico;

    const correspondeStatus =
      filtroStatus === "TODOS" || item.status === filtroStatus;

    return correspondeBusca && correspondePublico && correspondeStatus;
  });

  const total = comunicados.length;

  const enviados = comunicados.filter(
    (item) => item.status === "ENVIADO"
  ).length;

  const rascunhos = comunicados.filter(
    (item) => item.status === "RASCUNHO"
  ).length;

  const todosClientes = comunicados.filter(
    (item) => item.publico === "TODOS_CLIENTES"
  ).length;

  const dadosGrafico = [
    { nome: "Enviados", valor: enviados, cor: "#16A34A" },
    { nome: "Rascunhos", valor: rascunhos, cor: "#2563EB" },
    { nome: "Todos clientes", valor: todosClientes, cor: "#172E49" },
  ];

  if (carregandoAuth) return <AuthLoading />;

  return (
    <>
      <Sidebar />

      <main className="ml-[260px] min-h-screen bg-[#F5F7FA] p-8 xl:p-12">
        <Header
          title="Comunicados"
          subtitle="Gerencie e envie comunicados para seus clientes"
        />

        <section className="mb-8 grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-gray-500">
                  Total de comunicados
                </p>
                <h3 className="mt-2 text-3xl font-bold text-[#172E49]">
                  {total}
                </h3>
              </div>

              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#172E49]/10 text-[#172E49]">
                <Megaphone size={24} />
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-green-100 bg-green-50 p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-green-700">
                  Enviados
                </p>
                <h3 className="mt-2 text-3xl font-bold text-green-700">
                  {enviados}
                </h3>
              </div>

              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-green-700 shadow-sm">
                <CheckCircle2 size={24} />
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-blue-100 bg-blue-50 p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-blue-700">
                  Rascunhos
                </p>
                <h3 className="mt-2 text-3xl font-bold text-blue-700">
                  {rascunhos}
                </h3>
              </div>

              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-blue-700 shadow-sm">
                <FileText size={24} />
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-gray-500">
                  Para todos clientes
                </p>
                <h3 className="mt-2 text-3xl font-bold text-[#172E49]">
                  {todosClientes}
                </h3>
              </div>

              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#172E49]/10 text-[#172E49]">
                <UsersRound size={24} />
              </div>
            </div>
          </div>
        </section>

        {!mostrarFormulario ? (
          <>
            <section className="rounded-3xl border border-gray-100 bg-white p-6 shadow-sm">
              <div className="mb-6 flex flex-col gap-4 border-b border-gray-100 pb-5 xl:flex-row xl:items-center xl:justify-between">
                <div>
                  <h2 className="text-xl font-bold text-[#172E49]">
                    Lista de comunicados
                  </h2>
                  <p className="mt-1 text-sm text-gray-500">
                    Crie, filtre, edite e envie comunicados para grupos de
                    clientes.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={abrirNovo}
                  className="flex items-center justify-center gap-2 rounded-xl bg-[#172E49] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#1F3F63]"
                >
                  <Plus size={18} />
                  Novo comunicado
                </button>
              </div>

              <div className="mb-5 grid grid-cols-1 gap-3 xl:grid-cols-[1fr_220px_180px]">
                <div className="relative">
                  <Search
                    size={18}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                  />

                  <input
                    value={busca}
                    onChange={(e) => setBusca(e.target.value)}
                    placeholder="Buscar por título, mensagem, público ou status..."
                    className="h-11 w-full rounded-xl border border-gray-200 bg-[#F5F7FA] pl-10 pr-4 text-sm outline-none transition focus:border-[#172E49]"
                  />
                </div>

                <select
                  value={filtroPublico}
                  onChange={(e) => setFiltroPublico(e.target.value)}
                  className="h-11 rounded-xl border border-gray-200 bg-[#F5F7FA] px-4 text-sm outline-none transition focus:border-[#172E49]"
                >
                  <option value="TODOS">Todos os públicos</option>
                  <option value="TODOS_CLIENTES">Todos clientes</option>
                  <option value="PESSOA_FISICA">Pessoa Física</option>
                  <option value="EMPRESAS">Empresas</option>
                </select>

                <select
                  value={filtroStatus}
                  onChange={(e) => setFiltroStatus(e.target.value)}
                  className="h-11 rounded-xl border border-gray-200 bg-[#F5F7FA] px-4 text-sm outline-none transition focus:border-[#172E49]"
                >
                  <option value="TODOS">Todos status</option>
                  <option value="ENVIADO">Enviado</option>
                  <option value="RASCUNHO">Rascunho</option>
                </select>
              </div>

              <div className="mb-5 flex items-center gap-2 text-xs font-bold text-[#172E49]">
                <Filter size={15} />
                {comunicadosFiltrados.length} resultado
                {comunicadosFiltrados.length === 1 ? "" : "s"} encontrado
                {comunicadosFiltrados.length === 1 ? "" : "s"}
              </div>

              <div className="overflow-hidden rounded-2xl border border-gray-100">
                <table className="w-full text-left text-sm">
                  <thead className="bg-[#F5F7FA]">
                    <tr className="text-gray-600">
                      <th className="px-5 py-4">Título</th>
                      <th className="px-5 py-4">Público</th>
                      <th className="px-5 py-4">Data</th>
                      <th className="px-5 py-4 text-center">Status</th>
                      <th className="px-5 py-4 text-center">Ações</th>
                    </tr>
                  </thead>

                  <tbody>
                    {carregando ? (
                      <tr>
                        <td
                          colSpan={5}
                          className="px-5 py-10 text-center text-gray-500"
                        >
                          Carregando comunicados...
                        </td>
                      </tr>
                    ) : comunicadosFiltrados.length === 0 ? (
                      <tr>
                        <td
                          colSpan={5}
                          className="px-5 py-10 text-center text-gray-500"
                        >
                          Nenhum comunicado encontrado.
                        </td>
                      </tr>
                    ) : (
                      comunicadosFiltrados.map((item) => (
                        <tr
                          key={item.id}
                          className="border-t border-gray-100 transition hover:bg-[#F5F7FA]"
                        >
                          <td className="px-5 py-4 font-semibold text-gray-800">
                            {item.titulo}
                          </td>

                          <td className="px-5 py-4 text-gray-600">
                            {formatarPublico(item.publico)}
                          </td>

                          <td className="px-5 py-4 text-gray-600">
                            {formatarData(
                              item.enviadoEm || item.dataEnvio || item.criadoEm
                            )}
                          </td>

                          <td className="px-5 py-4 text-center">
                            <span
                              className={`rounded-full px-3 py-1 text-xs font-bold ${corStatus(
                                item.status
                              )}`}
                            >
                              {formatarStatus(item.status)}
                            </span>
                          </td>

                          <td className="px-5 py-4">
                            <div className="flex justify-center gap-2">
                              {item.status !== "ENVIADO" && (
                                <button
                                  type="button"
                                  onClick={() => enviarComunicado(item)}
                                  aria-label="Enviar comunicado"
                                  title="Enviar"
                                  className="flex h-9 w-9 items-center justify-center rounded-lg bg-green-50 text-green-700 transition hover:bg-green-600 hover:text-white"
                                >
                                  <Send size={16} />
                                </button>
                              )}

                              <button
                                type="button"
                                onClick={() => abrirEditar(item)}
                                aria-label="Editar comunicado"
                                title="Editar"
                                className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#172E49]/10 text-[#172E49] transition hover:bg-[#172E49] hover:text-white"
                              >
                                <Edit3 size={16} />
                              </button>

                              <button
                                type="button"
                                onClick={() => excluirComunicado(item.id)}
                                aria-label="Excluir comunicado"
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
                Resumo de comunicados
              </h2>

              <p className="mb-4 text-sm text-gray-500">
                Comparativo entre comunicados enviados, rascunhos e público
                geral.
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
          </>
        ) : (
          <form
            onSubmit={salvarComunicado}
            className="mx-auto max-w-[820px] rounded-3xl border border-gray-100 bg-white p-6 shadow-sm"
          >
            <div className="mb-6 flex items-center justify-between border-b border-gray-100 pb-5">
              <div>
                <h2 className="text-xl font-bold text-[#172E49]">
                  {editando ? "Editar comunicado" : "Novo comunicado"}
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  Defina o público-alvo e escreva a mensagem para os clientes.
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

            <label className="text-sm font-bold text-gray-700">Título</label>

            <input
              value={titulo}
              onChange={(e) => setTitulo(e.target.value)}
              className="mb-4 mt-2 w-full rounded-xl border border-gray-200 bg-[#F5F7FA] px-4 py-3 text-sm outline-none transition focus:border-[#172E49]"
              placeholder="Ex: Mudança tributária 2026"
              required
            />

            <label className="text-sm font-bold text-gray-700">
              Público-alvo
            </label>

            <select
              value={publico}
              onChange={(e) => setPublico(e.target.value as PublicoComunicado)}
              className="mb-4 mt-2 w-full rounded-xl border border-gray-200 bg-[#F5F7FA] px-4 py-3 text-sm outline-none transition focus:border-[#172E49]"
            >
              <option value="TODOS_CLIENTES">Todos clientes</option>
              <option value="PESSOA_FISICA">Pessoa Física</option>
              <option value="EMPRESAS">Empresas</option>
            </select>

            <label className="text-sm font-bold text-gray-700">Status</label>

            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as StatusComunicado)}
              className="mb-4 mt-2 w-full rounded-xl border border-gray-200 bg-[#F5F7FA] px-4 py-3 text-sm outline-none transition focus:border-[#172E49]"
            >
              <option value="RASCUNHO">Rascunho</option>
              <option value="ENVIADO">Enviado</option>
            </select>

            <label className="text-sm font-bold text-gray-700">Mensagem</label>

            <textarea
              value={mensagem}
              onChange={(e) => setMensagem(e.target.value)}
              className="mb-6 mt-2 min-h-[180px] w-full rounded-xl border border-gray-200 bg-[#F5F7FA] px-4 py-3 text-sm outline-none transition focus:border-[#172E49]"
              placeholder="Digite aqui o conteúdo do comunicado..."
              required
            />

            <button
              type="submit"
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#172E49] py-3 font-semibold text-white transition hover:bg-[#1F3F63]"
            >
              <Megaphone size={18} />
              {editando ? "Atualizar comunicado" : "Salvar comunicado"}
            </button>
          </form>
        )}
      </main>
    </>
  );
}
