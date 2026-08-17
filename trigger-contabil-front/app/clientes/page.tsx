"use client";

import { useEffect, useState } from "react";
import {
  Building2,
  CheckCircle2,
  Edit3,
  Plus,
  Search,
  Trash2,
  UserCheck,
  UsersRound,
  X,
} from "lucide-react";
import { toast } from "sonner";

import { Sidebar } from "../../components/Sidebar";
import { Header } from "../../components/Header";
import { ClientesBarChart } from "../../components/charts/ClientesBarChart";
import { apiFetch } from "../../services/api";
import { useAuth } from "../../hooks/useAuth";

export type Cliente = {
  id: string;
  nome: string;
  cnpj: string;
  regime: string;
  email?: string;
  telefone?: string;
  status: "Ativo" | "Inativo";
};

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000";

function limparCnpj(cnpj: string) {
  return cnpj.replace(/\D/g, "");
}

function corStatus(status: Cliente["status"]) {
  return status === "Ativo"
    ? "bg-green-100 text-green-700"
    : "bg-yellow-100 text-yellow-700";
}

export default function ClientesPage() {
  const { carregandoAuth } = useAuth({
    perfilPermitido: "FUNCIONARIO",
  });

  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [clienteEditando, setClienteEditando] = useState<Cliente | null>(null);

  const [nome, setNome] = useState("");
  const [cnpj, setCnpj] = useState("");
  const [regime, setRegime] = useState("");
  const [email, setEmail] = useState("");
  const [telefone, setTelefone] = useState("");
  const [status, setStatus] = useState<"Ativo" | "Inativo">("Ativo");
  const [busca, setBusca] = useState("");
  const [carregando, setCarregando] = useState(true);

  async function carregarClientes() {
    try {
      setCarregando(true);

      const data = await apiFetch("/clientes");

      const formatados: Cliente[] = Array.isArray(data)
        ? data.map((item) => ({
            id: String(item.id),
            nome:
              item.nome ||
              item.razaoSocial ||
              item.nomeFantasia ||
              "Cliente sem nome",
            cnpj: item.cnpj || "-",
            regime:
              item.regime ||
              item.regimeTributario ||
              item.porte ||
              "Empresa",
            email: item.email || "",
            telefone: item.telefone || "",
            status:
              item.status === "INATIVO" ||
              item.status === "Inativo" ||
              item.ativo === false
                ? "Inativo"
                : "Ativo",
          }))
        : [];

      setClientes(formatados);
    } catch (error) {
      console.error(error);
      setClientes([]);
      toast.error("Erro ao carregar clientes.");
    } finally {
      setCarregando(false);
    }
  }

  useEffect(() => {
    if (carregandoAuth) return;

    carregarClientes();
  }, [carregandoAuth]);

  async function consultarCnpj() {
    const cnpjLimpo = limparCnpj(cnpj);

    if (cnpjLimpo.length !== 14) {
      toast.warning("Informe um CNPJ válido com 14 dígitos.");
      return;
    }

    const toastId = toast.loading("Consultando CNPJ...");

    try {
      const resposta = await fetch(`${API_URL}/clientes/cnpj/${cnpjLimpo}`);
      const data = await resposta.json();

      if (!resposta.ok) {
        throw new Error(data?.erro || "Erro ao consultar CNPJ.");
      }

      setNome(data.razaoSocial || data.nome || data.nomeFantasia || "");
      setRegime(data.regime || data.porte || "Empresa");
      setEmail(data.email || "");
      setTelefone(data.telefone || "");

      toast.success("Dados encontrados e preenchidos automaticamente.", {
        id: toastId,
      });
    } catch (error) {
      console.error(error);
      toast.error("Não foi possível consultar o CNPJ.", {
        id: toastId,
      });
    }
  }

  function abrirNovoCliente() {
    setClienteEditando(null);
    setNome("");
    setCnpj("");
    setRegime("");
    setEmail("");
    setTelefone("");
    setStatus("Ativo");
    setMostrarFormulario(true);
  }

  function abrirEditarCliente(cliente: Cliente) {
    setClienteEditando(cliente);
    setNome(cliente.nome);
    setCnpj(cliente.cnpj);
    setRegime(cliente.regime);
    setEmail(cliente.email || "");
    setTelefone(cliente.telefone || "");
    setStatus(cliente.status);
    setMostrarFormulario(true);
  }

  function fecharFormulario() {
    setMostrarFormulario(false);
    setClienteEditando(null);
  }

  async function salvarCliente(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    try {
      const cnpjLimpo = limparCnpj(cnpj);

      if (clienteEditando) {
        await apiFetch(`/clientes/${clienteEditando.id}`, {
          method: "PUT",
          body: JSON.stringify({
            nome,
            cnpj: cnpjLimpo,
            regime,
            regimeTributario: regime,
            email,
            telefone,
            status: status === "Ativo" ? "ATIVO" : "INATIVO",
          }),
        });

        toast.success("Cliente atualizado com sucesso.");
      } else {
        await apiFetch("/clientes", {
          method: "POST",
          body: JSON.stringify({
            nome,
            cnpj: cnpjLimpo,
            regime,
            regimeTributario: regime,
            email,
            telefone,
            status: "ATIVO",
          }),
        });

        toast.success("Cliente cadastrado com sucesso.");
      }

      setMostrarFormulario(false);
      setClienteEditando(null);
      await carregarClientes();
    } catch (error) {
      console.error(error);

      toast.error(
        clienteEditando
          ? "Erro ao atualizar cliente."
          : "Erro ao salvar cliente."
      );
    }
  }

  async function excluirCliente(cliente: Cliente) {
    const confirmar = window.confirm(
      `Deseja realmente inativar o cliente "${cliente.nome}"?`
    );

    if (!confirmar) return;

    try {
      await apiFetch(`/clientes/${cliente.id}`, {
        method: "DELETE",
      });

      toast.success("Cliente inativado com sucesso.");
      await carregarClientes();
    } catch (error) {
      console.error(error);
      toast.error("Erro ao inativar cliente.");
    }
  }

  if (carregandoAuth) {
    return null;
  }

  const clientesFiltrados = clientes.filter((cliente) => {
    const termo = busca.toLowerCase();

    return (
      cliente.nome.toLowerCase().includes(termo) ||
      cliente.cnpj.toLowerCase().includes(termo) ||
      cliente.regime.toLowerCase().includes(termo) ||
      cliente.status.toLowerCase().includes(termo)
    );
  });

  const totalClientes = clientes.length;

  const clientesAtivos = clientes.filter(
    (cliente) => cliente.status === "Ativo"
  ).length;

  const clientesInativos = clientes.filter(
    (cliente) => cliente.status === "Inativo"
  ).length;

  return (
    <>
      <Sidebar />

      <main className="ml-[260px] min-h-screen bg-[#F5F7FA] p-8 xl:p-12">
        <Header title="Clientes" subtitle="Gerenciamento de clientes" />

        <section className="mb-8 grid grid-cols-1 gap-5 md:grid-cols-3">
          <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-gray-500">
                  Total de clientes
                </p>
                <h3 className="mt-2 text-3xl font-bold text-[#172E49]">
                  {totalClientes}
                </h3>
              </div>

              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#172E49]/10 text-[#172E49]">
                <UsersRound size={24} />
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-green-100 bg-green-50 p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-green-700">
                  Clientes ativos
                </p>
                <h3 className="mt-2 text-3xl font-bold text-green-700">
                  {clientesAtivos}
                </h3>
              </div>

              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-green-700 shadow-sm">
                <UserCheck size={24} />
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-yellow-100 bg-yellow-50 p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-yellow-700">
                  Clientes inativos
                </p>
                <h3 className="mt-2 text-3xl font-bold text-yellow-700">
                  {clientesInativos}
                </h3>
              </div>

              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-yellow-700 shadow-sm">
                <Building2 size={24} />
              </div>
            </div>
          </div>
        </section>

        {!mostrarFormulario ? (
          <section className="rounded-3xl border border-gray-100 bg-white p-6 shadow-sm">
            <div className="mb-6 flex flex-col gap-4 border-b border-gray-100 pb-5 xl:flex-row xl:items-center xl:justify-between">
              <div>
                <h2 className="text-xl font-bold text-[#172E49]">
                  Lista de clientes
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  Consulte, edite e gerencie os clientes cadastrados.
                </p>
              </div>

              <button
                type="button"
                onClick={abrirNovoCliente}
                className="flex items-center justify-center gap-2 rounded-xl bg-[#172E49] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#1F3F63]"
              >
                <Plus size={18} />
                Novo cliente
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
                  placeholder="Buscar por nome, CNPJ, regime ou status..."
                  className="h-11 w-full rounded-xl border border-gray-200 bg-[#F5F7FA] pl-10 pr-4 text-sm outline-none transition focus:border-[#172E49]"
                />
              </div>

              <span className="rounded-full bg-[#172E49]/10 px-4 py-2 text-xs font-bold text-[#172E49]">
                {clientesFiltrados.length} resultado
                {clientesFiltrados.length === 1 ? "" : "s"}
              </span>
            </div>

            <div className="overflow-hidden rounded-2xl border border-gray-100">
              <table className="w-full text-left text-sm">
                <thead className="bg-[#F5F7FA]">
                  <tr className="text-gray-600">
                    <th className="px-5 py-4">Cliente</th>
                    <th className="px-5 py-4">CNPJ</th>
                    <th className="px-5 py-4">Regime</th>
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
                        Carregando clientes...
                      </td>
                    </tr>
                  ) : clientesFiltrados.length === 0 ? (
                    <tr>
                      <td
                        colSpan={5}
                        className="px-5 py-10 text-center text-gray-500"
                      >
                        Nenhum cliente encontrado.
                      </td>
                    </tr>
                  ) : (
                    clientesFiltrados.map((cliente) => (
                      <tr
                        key={cliente.id}
                        className="border-t border-gray-100 transition hover:bg-[#F5F7FA]"
                      >
                        <td className="px-5 py-4 font-semibold text-gray-800">
                          {cliente.nome}
                        </td>

                        <td className="px-5 py-4 text-gray-600">
                          {cliente.cnpj}
                        </td>

                        <td className="px-5 py-4 text-gray-600">
                          {cliente.regime}
                        </td>

                        <td className="px-5 py-4 text-center">
                          <span
                            className={`rounded-full px-3 py-1 text-xs font-bold ${corStatus(
                              cliente.status
                            )}`}
                          >
                            {cliente.status}
                          </span>
                        </td>

                        <td className="px-5 py-4">
                          <div className="flex justify-center gap-3">
                            <button
                              type="button"
                              onClick={() => abrirEditarCliente(cliente)}
                              aria-label="Editar cliente"
                              title="Editar"
                              className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#172E49]/10 text-[#172E49] transition hover:bg-[#172E49] hover:text-white"
                            >
                              <Edit3 size={16} />
                            </button>

                            <button
                              type="button"
                              onClick={() => excluirCliente(cliente)}
                              aria-label="Inativar cliente"
                              title="Inativar"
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
        ) : (
          <form
            onSubmit={salvarCliente}
            className="mx-auto max-w-[820px] rounded-3xl border border-gray-100 bg-white p-6 shadow-sm"
          >
            <div className="mb-6 flex items-center justify-between border-b border-gray-100 pb-5">
              <div>
                <h2 className="text-xl font-bold text-[#172E49]">
                  {clienteEditando ? "Editar cliente" : "Novo cliente"}
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  Preencha os dados cadastrais do cliente.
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

            <label className="text-sm font-bold text-gray-700">CNPJ</label>

            <div className="mb-4 mt-2 flex flex-col gap-3 md:flex-row">
              <input
                value={cnpj}
                onChange={(e) => setCnpj(e.target.value)}
                className="w-full rounded-xl border border-gray-200 bg-[#F5F7FA] px-4 py-3 text-sm outline-none transition focus:border-[#172E49]"
                placeholder="00.000.000/0000-00"
                required
              />

              <button
                type="button"
                onClick={consultarCnpj}
                className="rounded-xl bg-[#172E49] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#1F3F63]"
              >
                Consultar
              </button>
            </div>

            <label className="text-sm font-bold text-gray-700">
              Razão social / Nome
            </label>

            <input
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              className="mb-4 mt-2 w-full rounded-xl border border-gray-200 bg-[#F5F7FA] px-4 py-3 text-sm outline-none transition focus:border-[#172E49]"
              required
            />

            <label className="text-sm font-bold text-gray-700">
              Regime / Tipo
            </label>

            <input
              value={regime}
              onChange={(e) => setRegime(e.target.value)}
              className="mb-4 mt-2 w-full rounded-xl border border-gray-200 bg-[#F5F7FA] px-4 py-3 text-sm outline-none transition focus:border-[#172E49]"
            />

            <label className="text-sm font-bold text-gray-700">E-mail</label>

            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mb-4 mt-2 w-full rounded-xl border border-gray-200 bg-[#F5F7FA] px-4 py-3 text-sm outline-none transition focus:border-[#172E49]"
              placeholder="cliente@empresa.com"
            />

            <label className="text-sm font-bold text-gray-700">Telefone</label>

            <input
              value={telefone}
              onChange={(e) => setTelefone(e.target.value)}
              className="mb-4 mt-2 w-full rounded-xl border border-gray-200 bg-[#F5F7FA] px-4 py-3 text-sm outline-none transition focus:border-[#172E49]"
              placeholder="(00) 00000-0000"
            />

            <label className="text-sm font-bold text-gray-700">Status</label>

            <select
              value={status}
              onChange={(e) =>
                setStatus(e.target.value as "Ativo" | "Inativo")
              }
              className="mb-6 mt-2 w-full rounded-xl border border-gray-200 bg-[#F5F7FA] px-4 py-3 text-sm outline-none transition focus:border-[#172E49]"
            >
              <option value="Ativo">Ativo</option>
              <option value="Inativo">Inativo</option>
            </select>

            <button
              type="submit"
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#172E49] py-3 font-semibold text-white transition hover:bg-[#1F3F63]"
            >
              <CheckCircle2 size={18} />
              {clienteEditando ? "Atualizar cliente" : "Salvar cliente"}
            </button>
          </form>
        )}

        <section className="mt-10 rounded-3xl border border-gray-100 bg-white p-6 shadow-sm">
          <ClientesBarChart clientes={clientes} />
        </section>
      </main>
    </>
  );
}
