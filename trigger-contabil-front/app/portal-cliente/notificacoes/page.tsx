"use client";

import { useEffect, useState } from "react";

import {
  AlertTriangle,
  BellRing,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Search,
} from "lucide-react";

import { toast } from "sonner";

import { PortalClienteSidebar } from "../../../components/PortalClienteSidebar";
import { Header } from "../../../components/Header";
import { apiFetch } from "../../../services/api";

type Notificacao = {
  id: number;
  tipo: string;
  mensagem: string;
  lida: boolean;
  criadoEm: string;
};

function formatarData(data?: string) {
  if (!data) return "-";

  return new Date(data).toLocaleDateString("pt-BR");
}

function estiloTipo(tipo: string) {
  const t = String(tipo || "").toUpperCase();

  if (t === "PRAZO") {
    return {
      card: "border-yellow-200 bg-yellow-50",
      badge: "bg-yellow-100 text-yellow-700",
      bolinha: "bg-yellow-500",
      icon: <Clock3 size={18} />,
    };
  }

  if (t === "FINANCEIRO") {
    return {
      card: "border-green-200 bg-green-50",
      badge: "bg-green-100 text-green-700",
      bolinha: "bg-green-500",
      icon: <CheckCircle2 size={18} />,
    };
  }

  if (t === "DOCUMENTO") {
    return {
      card: "border-blue-200 bg-blue-50",
      badge: "bg-blue-100 text-blue-700",
      bolinha: "bg-blue-500",
      icon: <BellRing size={18} />,
    };
  }

  if (t === "TAREFA") {
    return {
      card: "border-purple-200 bg-purple-50",
      badge: "bg-purple-100 text-purple-700",
      bolinha: "bg-purple-500",
      icon: <AlertTriangle size={18} />,
    };
  }

  return {
    card: "border-gray-200 bg-white",
    badge: "bg-[#172E49]/10 text-[#172E49]",
    bolinha: "bg-[#172E49]",
    icon: <BellRing size={18} />,
  };
}

export default function PortalClienteNotificacoesPage() {
  const [notificacoes, setNotificacoes] = useState<Notificacao[]>([]);
  const [filtro, setFiltro] = useState("TODAS");
  const [busca, setBusca] = useState("");
  const [carregando, setCarregando] = useState(true);

  async function carregarNotificacoes() {
    try {
      setCarregando(true);

      const data = await apiFetch("/portal-cliente/notificacoes");

      setNotificacoes(
        Array.isArray(data?.notificacoes) ? data.notificacoes : []
      );
    } catch (error) {
      console.error(error);

      toast.error("Erro ao carregar notificações.");
    } finally {
      setCarregando(false);
    }
  }

  useEffect(() => {
    carregarNotificacoes();
  }, []);

  const totalLidas = notificacoes.filter((n) => n.lida).length;

  const totalNaoLidas = notificacoes.filter((n) => !n.lida).length;

  const totalPrazos = notificacoes.filter(
    (n) => String(n.tipo).toUpperCase() === "PRAZO"
  ).length;

  const notificacoesFiltradas = notificacoes.filter((item) => {
    const termo = busca.toLowerCase();

    const correspondeBusca =
      item.mensagem.toLowerCase().includes(termo) ||
      item.tipo.toLowerCase().includes(termo);

    if (filtro === "TODAS") {
      return correspondeBusca;
    }

    if (filtro === "NAO_LIDAS") {
      return !item.lida && correspondeBusca;
    }

    if (filtro === "LIDAS") {
      return item.lida && correspondeBusca;
    }

    return correspondeBusca;
  });

  return (
    <>
      <PortalClienteSidebar />

      <main className="ml-[260px] min-h-screen bg-[#F5F7FA] p-8 xl:p-12">
        <Header
          title="Notificações"
          subtitle="Acompanhe os avisos enviados pelo escritório"
        />

        <section className="mb-8 grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-gray-500">Total</p>

                <h3 className="mt-2 text-3xl font-bold text-[#172E49]">
                  {notificacoes.length}
                </h3>
              </div>

              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#172E49]/10 text-[#172E49]">
                <BellRing size={24} />
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-green-100 bg-green-50 p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-green-700">
                  Lidas
                </p>

                <h3 className="mt-2 text-3xl font-bold text-green-700">
                  {totalLidas}
                </h3>
              </div>

              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-green-700 shadow-sm">
                <CheckCircle2 size={24} />
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-yellow-100 bg-yellow-50 p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-yellow-700">
                  Não lidas
                </p>

                <h3 className="mt-2 text-3xl font-bold text-yellow-700">
                  {totalNaoLidas}
                </h3>
              </div>

              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-yellow-700 shadow-sm">
                <Clock3 size={24} />
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-blue-100 bg-blue-50 p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-blue-700">
                  Prazos
                </p>

                <h3 className="mt-2 text-3xl font-bold text-blue-700">
                  {totalPrazos}
                </h3>
              </div>

              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-blue-700 shadow-sm">
                <CalendarDays size={24} />
              </div>
            </div>
          </div>
        </section>

        <section className="rounded-3xl border border-gray-100 bg-white p-6 shadow-sm">
          <div className="mb-6 flex flex-col gap-4 border-b border-gray-100 pb-5 xl:flex-row xl:items-center xl:justify-between">
            <div>
              <h2 className="text-xl font-bold text-[#172E49]">
                Minhas notificações
              </h2>

              <p className="text-sm text-gray-500">
                Consulte alertas, prazos e avisos enviados pelo escritório.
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
                  placeholder="Buscar notificação..."
                  className="h-11 w-full rounded-xl border border-gray-200 bg-[#F5F7FA] pl-10 pr-4 text-sm outline-none transition focus:border-[#172E49] md:w-72"
                />
              </div>

              <select
                value={filtro}
                onChange={(e) => setFiltro(e.target.value)}
                className="h-11 rounded-xl border border-gray-200 bg-[#F5F7FA] px-4 text-sm font-semibold outline-none transition focus:border-[#172E49]"
              >
                <option value="TODAS">Todas</option>
                <option value="NAO_LIDAS">Não lidas</option>
                <option value="LIDAS">Lidas</option>
              </select>
            </div>
          </div>

          {carregando ? (
            <div className="space-y-4">
              {[1, 2, 3, 4].map((item) => (
                <div
                  key={item}
                  className="h-32 animate-pulse rounded-2xl bg-[#F5F7FA]"
                />
              ))}
            </div>
          ) : notificacoesFiltradas.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-gray-300 bg-[#F9FAFB] p-10 text-center">
              <p className="font-semibold text-[#172E49]">
                Nenhuma notificação encontrada.
              </p>

              <p className="mt-1 text-sm text-gray-500">
                Quando o escritório enviar novos avisos, eles aparecerão aqui.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {notificacoesFiltradas.map((item) => {
                const estilo = estiloTipo(item.tipo);

                return (
                  <article
                    key={item.id}
                    className={`rounded-2xl border p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md ${estilo.card}`}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex gap-4">
                        <div
                          className={`mt-1 flex h-10 w-10 items-center justify-center rounded-2xl text-white ${estilo.bolinha}`}
                        >
                          {estilo.icon}
                        </div>

                        <div>
                          <div className="mb-2 flex flex-wrap items-center gap-3">
                            <span
                              className={`rounded-full px-3 py-1 text-xs font-bold ${estilo.badge}`}
                            >
                              {item.tipo}
                            </span>

                            <span className="text-xs font-semibold text-gray-500">
                              {formatarData(item.criadoEm)}
                            </span>
                          </div>

                          <p className="max-w-3xl text-sm leading-relaxed text-gray-800">
                            {item.mensagem}
                          </p>
                        </div>
                      </div>

                      <span
                        className={`rounded-full px-3 py-1 text-xs font-bold ${
                          item.lida
                            ? "bg-green-100 text-green-700"
                            : "bg-yellow-100 text-yellow-700"
                        }`}
                      >
                        {item.lida ? "Lida" : "Não lida"}
                      </span>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </main>
    </>
  );
}