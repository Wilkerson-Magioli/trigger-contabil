"use client";

import { useEffect, useState } from "react";
import { Sidebar } from "../../components/Sidebar";
import { Header } from "../../components/Header";
import { ClientesBarChart } from "../../components/charts/ClientesBarChart";
import { apiFetch } from "../../services/api";

type Cliente = {
  id: string;
  nome: string;
  cnpj: string;
  regime: string;
  email?: string;
  telefone?: string;
  status: "Ativo" | "Inativo";
};

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000";

const clientesFallback: Cliente[] = [
  {
    id: "1",
    nome: "Empresa ABC Ltda.",
    cnpj: "12.345.678/0001-90",
    regime: "Simples Nacional",
    status: "Ativo",
  },
  {
    id: "2",
    nome: "ARBAS Ltda.",
    cnpj: "35.987.098/0001-20",
    regime: "Lucro presumido",
    status: "Ativo",
  },
  {
    id: "3",
    nome: "Top Brasil Ltda.",
    cnpj: "32.415.876/0001-27",
    regime: "Tributário",
    status: "Inativo",
  },
];

function corStatus(status: Cliente["status"]) {
  return status === "Ativo" ? "text-green-600" : "text-yellow-600";
}

function limparCnpj(cnpj: string) {
  return cnpj.replace(/\D/g, "");
}

export default function ClientesPage() {
  const [clientes, setClientes] = useState<Cliente[]>(clientesFallback);
  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [clienteEditando, setClienteEditando] = useState<Cliente | null>(null);

  const [nome, setNome] = useState("");
  const [cnpj, setCnpj] = useState("");
  const [regime, setRegime] = useState("");
  const [email, setEmail] = useState("");
  const [telefone, setTelefone] = useState("");
  const [status, setStatus] = useState<"Ativo" | "Inativo">("Ativo");
  const [mensagem, setMensagem] = useState("");

  async function carregarClientes() {
    apiFetch("/clientes")
      .then((data) => {
        if (!Array.isArray(data) || data.length === 0) {
          setClientes(clientesFallback);
          return;
        }

        const formatados: Cliente[] = data.map((item) => ({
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
            item.status === "Inativo" ||
            item.status === "INATIVO" ||
            item.ativo === false
              ? "Inativo"
              : "Ativo",
        }));

        setClientes(formatados);
      })
      .catch(() => {
        setClientes(clientesFallback);
      });
  }

  useEffect(() => {
    carregarClientes();
  }, []);

  async function consultarCnpj() {
    const cnpjLimpo = limparCnpj(cnpj);

    if (cnpjLimpo.length !== 14) {
      setMensagem("Informe um CNPJ válido com 14 dígitos.");
      return;
    }

    setMensagem("Consultando CNPJ...");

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

      setMensagem("Dados encontrados e preenchidos automaticamente.");
    } catch (error) {
      console.error(error);
      setMensagem("Não foi possível consultar o CNPJ.");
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
    setMensagem("");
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
    setMensagem("");
    setMostrarFormulario(true);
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

        setMensagem("Cliente atualizado com sucesso.");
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

        setMensagem("Cliente cadastrado com sucesso.");
      }

      setMostrarFormulario(false);
      setClienteEditando(null);
      await carregarClientes();
    } catch (error) {
      console.error(error);
      setMensagem(
        clienteEditando
          ? "Erro ao atualizar cliente."
          : "Erro ao salvar cliente."
      );
    }
  }

  async function excluirCliente(cliente: Cliente) {
    const confirmar = window.confirm(
      `Deseja realmente excluir o cliente "${cliente.nome}"?`
    );

    if (!confirmar) return;

    try {
      await apiFetch(`/clientes/${cliente.id}`, {
        method: "DELETE",
      });

      setMensagem("Cliente excluído com sucesso.");
      await carregarClientes();
    } catch (error) {
      console.error(error);
      setMensagem("Erro ao excluir cliente.");
    }
  }

  return (
    <>
      <Sidebar />

      <main className="ml-[260px] min-h-screen bg-white p-12">
        <Header title="Clientes" subtitle="Gerenciamento de clientes" />

        {mensagem && (
          <div className="mb-5 rounded-md bg-[#F5F7FA] p-3 text-sm font-semibold text-[#172E49]">
            {mensagem}
          </div>
        )}

        {!mostrarFormulario ? (
          <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
            <div className="mb-4 flex items-center justify-between border-b pb-4">
              <h2 className="text-lg font-bold">Lista de clientes</h2>

              <button
                type="button"
                onClick={abrirNovoCliente}
                className="rounded-md bg-[#172E49] px-5 py-2 text-sm font-semibold text-white hover:bg-[#1F3F63]"
              >
                + Novo cliente
              </button>
            </div>

            <table className="w-full text-center text-sm">
              <thead>
                <tr className="text-gray-600">
                  <th className="py-4">Cliente</th>
                  <th>CNPJ</th>
                  <th>Regime</th>
                  <th>Status</th>
                  <th>Ações</th>
                </tr>
              </thead>

              <tbody>
                {clientes.map((cliente) => (
                  <tr key={cliente.id} className="bg-gray-50 font-semibold">
                    <td className="border-b-8 border-white py-4">
                      {cliente.nome}
                    </td>

                    <td className="border-b-8 border-white">{cliente.cnpj}</td>

                    <td className="border-b-8 border-white">
                      {cliente.regime}
                    </td>

                    <td
                      className={`border-b-8 border-white ${corStatus(
                        cliente.status
                      )}`}
                    >
                      {cliente.status}
                    </td>

                    <td className="border-b-8 border-white">
                      <div className="flex justify-center gap-4">
                        <button
                          type="button"
                          onClick={() => abrirEditarCliente(cliente)}
                          className="font-semibold text-[#172E49] hover:underline"
                        >
                          Editar
                        </button>

                        <button
                          type="button"
                          onClick={() => excluirCliente(cliente)}
                          className="font-semibold text-red-600 hover:underline"
                        >
                          Excluir
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        ) : (
          <form
            onSubmit={salvarCliente}
            className="mx-auto max-w-[760px] rounded-xl border border-gray-200 bg-white p-6 shadow-sm"
          >
            <div className="mb-6 flex items-center justify-between border-b pb-4">
              <h2 className="text-lg font-bold">
                {clienteEditando ? "Editar cliente" : "Novo cliente"}
              </h2>

              <button
                type="button"
                onClick={() => {
                  setMensagem("");
                  setMostrarFormulario(false);
                  setClienteEditando(null);
                }}
                className="rounded-md border border-[#172E49] px-5 py-2 text-sm font-semibold text-[#172E49] hover:bg-[#F5F7FA]"
              >
                Voltar
              </button>
            </div>

            <label className="text-sm font-bold">CNPJ</label>

            <div className="mb-4 mt-2 flex gap-3">
              <input
                value={cnpj}
                onChange={(e) => setCnpj(e.target.value)}
                className="w-full rounded-md border border-gray-300 px-4 py-3 outline-none focus:border-[#172E49]"
                placeholder="00.000.000/0000-00"
                required
              />

              <button
                type="button"
                onClick={consultarCnpj}
                className="rounded-md bg-[#172E49] px-5 py-3 text-sm font-semibold text-white hover:bg-[#1F3F63]"
              >
                Consultar
              </button>
            </div>

            <label className="text-sm font-bold">Razão social / Nome</label>

            <input
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              className="mb-4 mt-2 w-full rounded-md border border-gray-300 px-4 py-3 outline-none focus:border-[#172E49]"
              required
            />

            <label className="text-sm font-bold">Regime / Tipo</label>

            <input
              value={regime}
              onChange={(e) => setRegime(e.target.value)}
              className="mb-4 mt-2 w-full rounded-md border border-gray-300 px-4 py-3 outline-none focus:border-[#172E49]"
            />

            <label className="text-sm font-bold">E-mail</label>

            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mb-4 mt-2 w-full rounded-md border border-gray-300 px-4 py-3 outline-none focus:border-[#172E49]"
              placeholder="cliente@empresa.com"
            />

            <label className="text-sm font-bold">Telefone</label>

            <input
              value={telefone}
              onChange={(e) => setTelefone(e.target.value)}
              className="mb-4 mt-2 w-full rounded-md border border-gray-300 px-4 py-3 outline-none focus:border-[#172E49]"
              placeholder="(00) 00000-0000"
            />

            <label className="text-sm font-bold">Status</label>

            <select
              value={status}
              onChange={(e) =>
                setStatus(e.target.value as "Ativo" | "Inativo")
              }
              className="mb-5 mt-2 w-full rounded-md border border-gray-300 px-4 py-3 outline-none focus:border-[#172E49]"
            >
              <option value="Ativo">Ativo</option>
              <option value="Inativo">Inativo</option>
            </select>

            <button
              type="submit"
              className="w-full rounded-md bg-[#172E49] py-3 font-semibold text-white hover:bg-[#1F3F63]"
            >
              {clienteEditando ? "Atualizar cliente" : "Salvar cliente"}
            </button>
          </form>
        )}

        <ClientesBarChart />
      </main>
    </>
  );
}