"use client";

import { useEffect, useState } from "react";
import { PortalClienteSidebar } from "../../../components/PortalClienteSidebar";
import { Header } from "../../../components/Header";
import { apiFetch } from "../../../services/api";

type Cliente = {
  id: number;
  nome: string;
  email?: string | null;
  telefone?: string | null;
  cnpj?: string | null;
  estado?: string | null;
  nicho?: string | null;
  regimeTributario?: string | null;
  status?: string | null;
};

export default function PortalClientePerfilPage() {
  const [cliente, setCliente] = useState<Cliente | null>(null);
  const [telefone, setTelefone] = useState("");
  const [estado, setEstado] = useState("");
  const [nicho, setNicho] = useState("");
  const [regimeTributario, setRegimeTributario] = useState("");
  const [mensagem, setMensagem] = useState("");
  const [carregando, setCarregando] = useState(true);

  async function carregarPerfil() {
    try {
      setCarregando(true);

      const data = await apiFetch("/portal-cliente/perfil");

      const clienteData = data?.cliente || data;

      setCliente(clienteData || null);
      setTelefone(clienteData?.telefone || "");
      setEstado(clienteData?.estado || "");
      setNicho(clienteData?.nicho || "");
      setRegimeTributario(clienteData?.regimeTributario || "");

      setMensagem("");
    } catch (error) {
      console.error(error);
      setMensagem("Erro ao carregar perfil.");
    } finally {
      setCarregando(false);
    }
  }

  useEffect(() => {
    carregarPerfil();
  }, []);

  async function salvarPerfil(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    try {
      await apiFetch("/portal-cliente/perfil", {
        method: "PUT",
        body: JSON.stringify({
          telefone,
          estado,
          nicho,
          regimeTributario
        })
      });

      setMensagem("Perfil atualizado com sucesso.");

      await carregarPerfil();
    } catch (error) {
      console.error(error);
      setMensagem("Erro ao atualizar perfil.");
    }
  }

  return (
    <>
      <PortalClienteSidebar />

      <main className="ml-[260px] min-h-screen bg-[#F5F7FA] p-12">
        <Header
          title="Perfil"
          subtitle="Consulte e atualize os dados da sua empresa"
        />

        {mensagem && (
          <div className="mb-5 rounded-md bg-white p-3 text-sm font-semibold text-[#172E49] shadow-sm">
            {mensagem}
          </div>
        )}

        <form
          onSubmit={salvarPerfil}
          className="max-w-[760px] rounded-xl border border-gray-200 bg-white p-6 shadow-sm"
        >
          <h2 className="mb-5 text-lg font-bold text-[#172E49]">
            Dados da empresa
          </h2>

          {carregando ? (
            <p className="text-sm text-gray-500">
              Carregando perfil...
            </p>
          ) : (
            <>
              <label className="text-sm font-bold">Nome</label>
              <input
                disabled
                value={cliente?.nome || ""}
                className="mb-4 mt-2 w-full rounded-md border border-gray-300 bg-gray-100 px-4 py-3"
              />

              <label className="text-sm font-bold">CNPJ</label>
              <input
                disabled
                value={cliente?.cnpj || ""}
                className="mb-4 mt-2 w-full rounded-md border border-gray-300 bg-gray-100 px-4 py-3"
              />

              <label className="text-sm font-bold">E-mail</label>
              <input
                disabled
                value={cliente?.email || ""}
                className="mb-4 mt-2 w-full rounded-md border border-gray-300 bg-gray-100 px-4 py-3"
              />

              <label className="text-sm font-bold">Telefone</label>
              <input
                value={telefone}
                onChange={(e) => setTelefone(e.target.value)}
                className="mb-4 mt-2 w-full rounded-md border border-gray-300 px-4 py-3 outline-none focus:border-[#172E49]"
              />

              <label className="text-sm font-bold">Estado</label>
              <input
                value={estado}
                onChange={(e) => setEstado(e.target.value)}
                className="mb-4 mt-2 w-full rounded-md border border-gray-300 px-4 py-3 outline-none focus:border-[#172E49]"
              />

              <label className="text-sm font-bold">Nicho / Segmento</label>
              <input
                value={nicho}
                onChange={(e) => setNicho(e.target.value)}
                className="mb-4 mt-2 w-full rounded-md border border-gray-300 px-4 py-3 outline-none focus:border-[#172E49]"
              />

              <label className="text-sm font-bold">
                Regime tributário
              </label>
              <input
                value={regimeTributario}
                onChange={(e) => setRegimeTributario(e.target.value)}
                className="mb-6 mt-2 w-full rounded-md border border-gray-300 px-4 py-3 outline-none focus:border-[#172E49]"
              />

              <button
                type="submit"
                className="w-full rounded-md bg-[#172E49] py-3 font-semibold text-white hover:bg-[#1F3F63]"
              >
                Salvar alterações
              </button>
            </>
          )}
        </form>
      </main>
    </>
  );
}