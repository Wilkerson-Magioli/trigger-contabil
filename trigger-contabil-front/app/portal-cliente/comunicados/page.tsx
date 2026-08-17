"use client";

import { useEffect, useState } from "react";
import {
  BellRing,
  CalendarDays,
  CheckCircle2,
  FileText,
  Megaphone,
  Search,
} from "lucide-react";
import { toast } from "sonner";

import { PortalClienteSidebar } from "../../../components/PortalClienteSidebar";
import { Header } from "../../../components/Header";
import { apiFetch } from "../../../services/api";

type Comunicado = {
  id: number;
  titulo: string;
  mensagem: string;
  publico: string;
  status: string;
  criadoEm: string;
  enviadoEm?: string | null;
};

function formatarData(data?: string) {
  if (!data) return "-";
  return new Date(data).toLocaleDateString("pt-BR");
}

function formatarPublico(publico: string) {
  if (publico === "TODOS_CLIENTES") return "Todos os clientes";
  if (publico === "PESSOA_FISICA") return "Pessoa Física";
  if (publico === "PESSOA_JURIDICA") return "Pessoa Jurídica";
  if (publico === "EMPRESAS") return "Pessoa Jurídica";
  return publico;
}

function estiloPublico(publico: string) {
  if (publico === "TODOS_CLIENTES") {
    return "bg-[#172E49]/10 text-[#172E49]";
  }

  if (publico === "PESSOA_FISICA") {
    return "bg-yellow-100 text-yellow-700";
  }

  return "bg-green-100 text-green-700";
}

function formatarStatus(status: string) {
  if (status === "ENVIADO") return "Enviado";
  if (status === "RASCUNHO") return "Rascunho";
  return status;
}

export default function PortalClienteComunicadosPage() {
  const [comunicados, setComunicados] = useState<Comunicado[]>([]);
  const [filtro, setFiltro] = useState("TODOS");
  const [busca, setBusca] = useState("");
  const [carregando, setCarregando] = useState(true);

  async function carregarComunicados() {
    try {
      setCarregando(true);

      const data = await apiFetch("/portal-cliente/comunicados");

      setComunicados(Array.isArray(data?.comunicados) ? data.comunicados : []);
    } catch (error) {
      console.error(error);
      toast.error("Erro ao carregar comunicados.");
    } finally {
      setCarregando(false);
    }
  }

  useEffect(() => {
    carregarComunicados();
  }, []);

  const comunicadosFiltrados = comunicados.filter((item) => {
    const termo = busca.toLowerCase();

    const correspondeBusca =
      item.titulo.toLowerCase().includes(termo) ||
      item.mensagem.toLowerCase().includes(termo) ||
      formatarPublico(item.publico).toLowerCase().includes(termo) ||
      formatarStatus(item.status).toLowerCase().includes(termo);

    const correspondeFiltro = filtro === "TODOS" || item.publico === filtro;

    return correspondeBusca && correspondeFiltro;
  });

  const totalRecebidos = comunicados.length;
  const totalGerais = comunicados.filter(
    (item) => item.publico === "TODOS_CLIENTES"
  ).length;
  const totalPessoaFisica = comunicados.filter(
    (item) => item.publico === "PESSOA_FISICA"
  ).length;
  const ultimaAtualizacao = comunicados[0]
    ? formatarData(comunicados[0].enviadoEm || comunicados[0].criadoEm)
    : "-";

  return (
    <>
      <PortalClienteSidebar />

      <main className="ml-[260px] min-h-screen bg-[#F5F7FA] p-8 xl:p-12">
        <Header
          title="Comunicados"
          subtitle="Veja os comunicados enviados pelo escritório"
        />

        <section className="mb-8 grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-gray-500">
                  Total recebido
                </p>
                <h3 className="mt-2 text-3xl font-bold text-[#172E49]">
                  {totalRecebidos}
                </h3>
              </div>

              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#172E49]/10 text-[#172E49]">
                <Megaphone size={24} />
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-blue-100 bg-blue-50 p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-[#172E49]">
                  Comunicados gerais
                </p>
                <h3 className="mt-2 text-3xl font-bold text-[#172E49]">
                  {totalGerais}
                </h3>
              </div>

              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-[#172E49] shadow-sm">
                <BellRing size={24} />
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-yellow-100 bg-yellow-50 p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-yellow-700">
                  Pessoa Física
                </p>
                <h3 className="mt-2 text-3xl font-bold text-yellow-700">
                  {totalPessoaFisica}
                </h3>
              </div>

              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-yellow-700 shadow-sm">
                <FileText size={24} />
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-green-100 bg-green-50 p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-green-700">
                  Última atualização
                </p>
                <h3 className="mt-2 text-lg font-bold text-green-700">
                  {ultimaAtualizacao}
                </h3>
              </div>

              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-green-700 shadow-sm">
                <CalendarDays size={24} />
              </div>
            </div>
          </div>
        </section>

        <section className="mb-8 rounded-3xl border border-gray-100 bg-white p-6 shadow-sm">
          <div className="flex flex-col gap-6 xl:flex-row xl:items-center xl:justify-between">
            <div>
              <h2 className="text-xl font-bold text-[#172E49]">
                Central de comunicados
              </h2>

              <p className="mt-2 max-w-[760px] text-sm leading-relaxed text-gray-600">
                Aqui ficam os avisos gerais, prazos, orientações e mensagens
                importantes enviadas pelo escritório contábil.
              </p>
            </div>

            <div className="rounded-2xl bg-[#172E49] px-6 py-4 text-white">
              <p className="text-xs font-medium text-blue-100">
                Trigger Contábil
              </p>
              <p className="mt-1 text-sm font-semibold">
                Comunicação oficial com o cliente
              </p>
            </div>
          </div>
        </section>

        <section className="rounded-3xl border border-gray-100 bg-white p-6 shadow-sm">
          <div className="mb-6 flex flex-col gap-4 border-b border-gray-100 pb-5 xl:flex-row xl:items-center xl:justify-between">
            <div>
              <h2 className="text-lg font-bold text-[#172E49]">
                Comunicados recebidos
              </h2>

              <p className="text-sm text-gray-500">
                Consulte as mensagens enviadas para sua empresa.
              </p>
            </div>

            <div className="flex flex-col gap-3 md:flex-row">
              <div className="relative">
                <Search
                  size={18}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                />

                <input
                  value={busca}
                  onChange={(e) => setBusca(e.target.value)}
                  placeholder="Buscar comunicado..."
                  className="h-11 w-full rounded-xl border border-gray-200 bg-[#F5F7FA] pl-10 pr-4 text-sm outline-none transition focus:border-[#172E49] md:w-72"
                />
              </div>

              <select
                value={filtro}
                onChange={(e) => setFiltro(e.target.value)}
                className="h-11 rounded-xl border border-gray-200 bg-[#F5F7FA] px-4 text-sm font-semibold outline-none transition focus:border-[#172E49]"
              >
                <option value="TODOS">Todos</option>
                <option value="TODOS_CLIENTES">Todos os clientes</option>
                <option value="PESSOA_FISICA">Pessoa Física</option>
                <option value="PESSOA_JURIDICA">Pessoa Jurídica</option>
                <option value="EMPRESAS">Empresas</option>
              </select>
            </div>
          </div>

          {carregando ? (
            <div className="grid gap-5">
              {[1, 2, 3].map((item) => (
                <div
                  key={item}
                  className="h-44 animate-pulse rounded-2xl bg-[#F5F7FA]"
                />
              ))}
            </div>
          ) : comunicadosFiltrados.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-gray-300 bg-[#F9FAFB] p-10 text-center">
              <p className="font-semibold text-[#172E49]">
                Nenhum comunicado encontrado.
              </p>

              <p className="mt-1 text-sm text-gray-500">
                Quando houver novos comunicados, eles aparecerão aqui.
              </p>
            </div>
          ) : (
            <div className="grid gap-5">
              {comunicadosFiltrados.map((item) => (
                <article
                  key={item.id}
                  className="rounded-2xl border border-gray-100 bg-[#F9FAFB] p-5 transition hover:-translate-y-1 hover:shadow-md"
                >
                  <div className="mb-4 flex items-start justify-between gap-4">
                    <div>
                      <h3 className="text-xl font-bold text-[#172E49]">
                        {item.titulo}
                      </h3>

                      <p className="mt-1 text-xs font-semibold text-gray-500">
                        Enviado em {formatarData(item.enviadoEm || item.criadoEm)}
                      </p>
                    </div>

                    <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-bold text-green-700">
                      <CheckCircle2 size={13} className="mr-1 inline" />
                      {formatarStatus(item.status)}
                    </span>
                  </div>

                  <p className="mb-5 rounded-2xl bg-white p-4 text-sm leading-relaxed text-gray-700">
                    {item.mensagem}
                  </p>

                  <div className="flex items-center justify-between">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-bold ${estiloPublico(
                        item.publico
                      )}`}
                    >
                      {formatarPublico(item.publico)}
                    </span>

                    <span className="text-xs font-semibold text-gray-500">
                      Trigger Contábil
                    </span>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </main>
    </>
  );
}
