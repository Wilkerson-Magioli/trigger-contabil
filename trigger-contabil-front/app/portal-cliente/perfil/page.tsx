"use client";

import { useEffect, useState } from "react";

import {
  Building2,
  CheckCircle2,
  Globe2,
  Mail,
  Phone,
  Save,
  ShieldCheck,
} from "lucide-react";

import { toast } from "sonner";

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
    } catch (error) {
      console.error(error);

      toast.error("Erro ao carregar perfil.");
    } finally {
      setCarregando(false);
    }
  }

  useEffect(() => {
    carregarPerfil();
  }, []);

  async function salvarPerfil(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const toastId = toast.loading("Atualizando perfil...");

    try {
      await apiFetch("/portal-cliente/perfil", {
        method: "PUT",
        body: JSON.stringify({
          telefone,
          estado,
          nicho,
          regimeTributario,
        }),
      });

      toast.success("Perfil atualizado com sucesso.", {
        id: toastId,
      });

      await carregarPerfil();
    } catch (error) {
      console.error(error);

      toast.error("Erro ao atualizar perfil.", {
        id: toastId,
      });
    }
  }

  return (
    <>
      <PortalClienteSidebar />

      <main className="ml-[260px] min-h-screen bg-[#F5F7FA] p-8 xl:p-12">
        <Header
          title="Perfil"
          subtitle="Consulte e atualize os dados da sua empresa"
        />

        <section className="mb-8 grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-gray-500">
                  Empresa
                </p>

                <h3 className="mt-2 text-lg font-bold text-[#172E49]">
                  {cliente?.nome || "-"}
                </h3>
              </div>

              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#172E49]/10 text-[#172E49]">
                <Building2 size={24} />
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-blue-100 bg-blue-50 p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-blue-700">
                  Estado
                </p>

                <h3 className="mt-2 text-2xl font-bold text-blue-700">
                  {estado || "-"}
                </h3>
              </div>

              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-blue-700 shadow-sm">
                <Globe2 size={24} />
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-green-100 bg-green-50 p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-green-700">
                  Regime
                </p>

                <h3 className="mt-2 text-lg font-bold text-green-700">
                  {regimeTributario || "-"}
                </h3>
              </div>

              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-green-700 shadow-sm">
                <ShieldCheck size={24} />
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-yellow-100 bg-yellow-50 p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-yellow-700">
                  Segmento
                </p>

                <h3 className="mt-2 text-lg font-bold text-yellow-700">
                  {nicho || "-"}
                </h3>
              </div>

              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-yellow-700 shadow-sm">
                <CheckCircle2 size={24} />
              </div>
            </div>
          </div>
        </section>

        <form
          onSubmit={salvarPerfil}
          className="rounded-3xl border border-gray-100 bg-white p-6 shadow-sm"
        >
          <div className="mb-6 flex items-center justify-between border-b border-gray-100 pb-5">
            <div>
              <h2 className="text-xl font-bold text-[#172E49]">
                Dados da empresa
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                Atualize os dados cadastrais da empresa.
              </p>
            </div>

            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#172E49]/10 text-[#172E49]">
              <Building2 size={24} />
            </div>
          </div>

          {carregando ? (
            <div className="grid gap-5">
              {[1, 2, 3, 4, 5].map((item) => (
                <div key={item}>
                  <div className="mb-2 h-4 w-32 animate-pulse rounded bg-gray-200" />

                  <div className="h-12 w-full animate-pulse rounded-xl bg-gray-200" />
                </div>
              ))}
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
                <div>
                  <label className="text-sm font-bold text-gray-700">
                    Nome da empresa
                  </label>

                  <div className="relative mt-2">
                    <Building2
                      size={18}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                    />

                    <input
                      disabled
                      value={cliente?.nome || ""}
                      className="h-12 w-full rounded-xl border border-gray-200 bg-gray-100 pl-11 pr-4 text-sm text-gray-700"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-sm font-bold text-gray-700">
                    CNPJ
                  </label>

                  <input
                    disabled
                    value={cliente?.cnpj || ""}
                    className="mt-2 h-12 w-full rounded-xl border border-gray-200 bg-gray-100 px-4 text-sm text-gray-700"
                  />
                </div>

                <div>
                  <label className="text-sm font-bold text-gray-700">
                    E-mail
                  </label>

                  <div className="relative mt-2">
                    <Mail
                      size={18}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                    />

                    <input
                      disabled
                      value={cliente?.email || ""}
                      className="h-12 w-full rounded-xl border border-gray-200 bg-gray-100 pl-11 pr-4 text-sm text-gray-700"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-sm font-bold text-gray-700">
                    Telefone
                  </label>

                  <div className="relative mt-2">
                    <Phone
                      size={18}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                    />

                    <input
                      value={telefone}
                      onChange={(e) => setTelefone(e.target.value)}
                      className="h-12 w-full rounded-xl border border-gray-200 bg-[#F5F7FA] pl-11 pr-4 text-sm outline-none transition focus:border-[#172E49]"
                      placeholder="(53) 99999-9999"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-sm font-bold text-gray-700">
                    Estado
                  </label>

                  <input
                    value={estado}
                    onChange={(e) => setEstado(e.target.value)}
                    className="mt-2 h-12 w-full rounded-xl border border-gray-200 bg-[#F5F7FA] px-4 text-sm outline-none transition focus:border-[#172E49]"
                    placeholder="Rio Grande do Sul"
                  />
                </div>

                <div>
                  <label className="text-sm font-bold text-gray-700">
                    Nicho / Segmento
                  </label>

                  <input
                    value={nicho}
                    onChange={(e) => setNicho(e.target.value)}
                    className="mt-2 h-12 w-full rounded-xl border border-gray-200 bg-[#F5F7FA] px-4 text-sm outline-none transition focus:border-[#172E49]"
                    placeholder="Comércio, Serviços, Tecnologia..."
                  />
                </div>
              </div>

              <div className="mt-5">
                <label className="text-sm font-bold text-gray-700">
                  Regime tributário
                </label>

                <input
                  value={regimeTributario}
                  onChange={(e) => setRegimeTributario(e.target.value)}
                  className="mt-2 h-12 w-full rounded-xl border border-gray-200 bg-[#F5F7FA] px-4 text-sm outline-none transition focus:border-[#172E49]"
                  placeholder="Simples Nacional"
                />
              </div>

              <button
                type="submit"
                className="mt-8 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#172E49] text-sm font-semibold text-white transition hover:bg-[#1F3F63]"
              >
                <Save size={18} />
                Salvar alterações
              </button>
            </>
          )}
        </form>
      </main>
    </>
  );
}