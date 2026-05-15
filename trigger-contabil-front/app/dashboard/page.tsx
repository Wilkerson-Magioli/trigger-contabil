"use client";

import { useEffect, useState } from "react";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  Cell,
} from "recharts";

import {
  CheckCircle2,
  ClipboardList,
  UsersRound,
  UserCheck,
  BarChart3,
  ArrowRight,
} from "lucide-react";

import { toast } from "sonner";

import { Sidebar } from "../../components/Sidebar";
import { Header } from "../../components/Header";

import { apiFetch } from "../../services/api";

import { useAuth } from "../../hooks/useAuth";

type Cliente = {
  id: string;
  nome: string;
  status?: string;
};

type CardsResumo = {
  clientesCadastrados: number;
  clientesAtivos: number;
  tarefasAbertas: number;
  tarefasConcluidas: number;
};

type CardResumo = {
  label: string;
  value: number | string;
  color: string;
  bg: string;
  border: string;
  icon: React.ReactNode;
  description: string;
};

function DashboardCard({
  label,
  value,
  color,
  bg,
  border,
  icon,
  description,
}: CardResumo) {
  return (
    <div
      className={`rounded-2xl border ${border} ${bg} p-5 shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-lg`}
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className={`text-sm font-semibold ${color}`}>
            {label}
          </p>

          <p className="mt-3 text-3xl font-bold text-[#111827]">
            {value}
          </p>
        </div>

        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/80 text-[#172E49] shadow-sm">
          {icon}
        </div>
      </div>

      <p className="mt-4 text-xs text-gray-500">
        {description}
      </p>
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <>
      <section className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-4">
        {[1, 2, 3, 4].map((item) => (
          <div
            key={item}
            className="h-36 animate-pulse rounded-2xl border border-gray-100 bg-white p-5 shadow-sm"
          />
        ))}
      </section>

      <section className="mt-10 h-[420px] animate-pulse rounded-3xl border border-gray-100 bg-white p-6 shadow-sm" />

      <section className="mt-10 h-[300px] animate-pulse rounded-3xl border border-gray-100 bg-white p-6 shadow-sm" />
    </>
  );
}

export default function DashboardPage() {

  const { carregandoAuth } = useAuth({
    perfilPermitido: "FUNCIONARIO",
  });

  const [clientes, setClientes] = useState<Cliente[]>([]);

  const [cardsResumo, setCardsResumo] =
    useState<CardsResumo>({
      clientesCadastrados: 0,
      clientesAtivos: 0,
      tarefasAbertas: 0,
      tarefasConcluidas: 0,
    });

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (carregandoAuth) return;

    carregarDashboard();
  }, [carregandoAuth]);

  async function carregarDashboard() {
    try {
      setLoading(true);

      const data = await apiFetch(
        "/dashboard/resumo"
      );

      setCardsResumo({
        clientesCadastrados:
          data?.cards?.clientesCadastrados || 0,

        clientesAtivos:
          data?.cards?.clientesAtivos || 0,

        tarefasAbertas:
          data?.cards?.tarefasAbertas || 0,

        tarefasConcluidas:
          data?.cards?.tarefasConcluidas || 0,
      });

      const clientesApi = Array.isArray(
        data?.clientesRecentes
      )
        ? data.clientesRecentes
        : [];

      const clientesFormatados: Cliente[] =
        clientesApi.map((item: any) => ({
          id: String(item.id),

          nome:
            item.nome ||
            item.razaoSocial ||
            item.nomeFantasia ||
            "Cliente",

          status:
            item.status === "INATIVO" ||
            item.status === "Inativo" ||
            item.ativo === false
              ? "Inativo"
              : "Ativo",
        }));

      setClientes(clientesFormatados);
    } catch (error) {
      console.error(
        "Erro ao carregar dashboard:",
        error
      );

      toast.error(
        error instanceof Error
          ? error.message
          : "Erro ao carregar dashboard."
      );
    } finally {
      setLoading(false);
    }
  }

  if (carregandoAuth) {
    return null;
  }

  const cards: CardResumo[] = [
    {
      label: "Clientes cadastrados",

      value: loading
        ? "..."
        : cardsResumo.clientesCadastrados,

      color: "text-[#172E49]",

      bg: "bg-blue-50",

      border: "border-blue-100",

      icon: <UsersRound size={24} />,

      description:
        "Total de clientes registrados no sistema",
    },

    {
      label: "Clientes ativos",

      value: loading
        ? "..."
        : cardsResumo.clientesAtivos,

      color: "text-green-700",

      bg: "bg-green-50",

      border: "border-green-100",

      icon: <UserCheck size={24} />,

      description:
        "Clientes disponíveis para atendimento",
    },

    {
      label: "Tarefas abertas",

      value: loading
        ? "..."
        : cardsResumo.tarefasAbertas,

      color: "text-yellow-700",

      bg: "bg-yellow-50",

      border: "border-yellow-100",

      icon: <ClipboardList size={24} />,

      description:
        "Demandas pendentes ou em andamento",
    },

    {
      label: "Tarefas concluídas",

      value: loading
        ? "..."
        : cardsResumo.tarefasConcluidas,

      color: "text-red-700",

      bg: "bg-red-50",

      border: "border-red-100",

      icon: <CheckCircle2 size={24} />,

      description:
        "Atividades finalizadas pela equipe",
    },
  ];

  const graficoData = [
    {
      nome: "Clientes",

      valor:
        cardsResumo.clientesCadastrados,

      cor: "#172E49",
    },

    {
      nome: "Ativos",

      valor: cardsResumo.clientesAtivos,

      cor: "#22C55E",
    },

    {
      nome: "Abertas",

      valor: cardsResumo.tarefasAbertas,

      cor: "#EAB308",
    },

    {
      nome: "Concluídas",

      valor:
        cardsResumo.tarefasConcluidas,

      cor: "#EF4444",
    },
  ];

  return (
    <>
      <Sidebar />

      <main className="ml-[260px] min-h-screen bg-[#F5F7FA] p-8 xl:p-12">
        <Header
          title="Dashboard"
          subtitle="Visão geral do sistema"
        />

        <section className="mb-8 overflow-hidden rounded-3xl bg-[#172E49] p-8 text-white shadow-sm">
          <div className="flex flex-col gap-6 xl:flex-row xl:items-center xl:justify-between">
            <div>
              <p className="text-sm font-semibold text-blue-100">
                Área interna
              </p>

              <h1 className="mt-2 text-3xl font-bold">
                Bem-vindo ao Trigger
                Contábil
              </h1>

              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-blue-100">
                Gerencie clientes,
                documentos, tarefas e
                financeiro em uma
                plataforma integrada para
                escritórios contábeis.
              </p>
            </div>

            <div className="rounded-2xl bg-white/10 p-5">
              <div className="flex items-center gap-3">
                <BarChart3 size={28} />

                <div>
                  <p className="text-sm text-blue-100">
                    Resumo operacional
                  </p>

                  <p className="text-2xl font-bold">
                    {cardsResumo.clientesCadastrados +
                      cardsResumo.tarefasAbertas +
                      cardsResumo.tarefasConcluidas}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {loading ? (
          <DashboardSkeleton />
        ) : (
          <>
            <section className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-4">
              {cards.map((card) => (
                <DashboardCard
                  key={card.label}
                  label={card.label}
                  value={card.value}
                  color={card.color}
                  bg={card.bg}
                  border={card.border}
                  icon={card.icon}
                  description={
                    card.description
                  }
                />
              ))}
            </section>

            <section className="mt-10 rounded-3xl border border-gray-100 bg-white p-6 shadow-sm">
              <div className="mb-6 flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
                <div>
                  <h2 className="text-xl font-bold text-[#172E49]">
                    Resumo do sistema
                  </h2>

                  <p className="mt-1 text-sm text-gray-500">
                    Indicadores gerais de
                    clientes e tarefas
                    cadastradas.
                  </p>
                </div>

                <span className="rounded-full bg-[#172E49]/10 px-4 py-2 text-xs font-bold text-[#172E49]">
                  Atualizado em tempo real
                </span>
              </div>

              <div className="h-[320px] min-h-[320px] w-full">
                <ResponsiveContainer
                  width="100%"
                  height="100%"
                >
                  <BarChart data={graficoData}>
                    <CartesianGrid strokeDasharray="3 3" />

                    <XAxis dataKey="nome" />

                    <YAxis
                      allowDecimals={false}
                    />

                    <Tooltip />

                    <Bar
                      dataKey="valor"
                      radius={[10, 10, 0, 0]}
                    >
                      {graficoData.map(
                        (item) => (
                          <Cell
                            key={item.nome}
                            fill={item.cor}
                          />
                        )
                      )}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </section>

            <section className="mt-10 rounded-3xl border border-gray-100 bg-white p-6 shadow-sm">
              <div className="mb-5 flex items-center justify-between border-b border-gray-100 pb-4">
                <div>
                  <h2 className="text-lg font-bold text-[#172E49]">
                    Clientes recentes
                  </h2>

                  <p className="mt-1 text-sm text-gray-500">
                    Últimos clientes
                    cadastrados no sistema.
                  </p>
                </div>

                <a
                  href="/clientes"
                  className="flex items-center gap-2 rounded-xl bg-[#172E49] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#0f2238]"
                >
                  Ver todos

                  <ArrowRight size={16} />
                </a>
              </div>

              <div className="overflow-hidden rounded-2xl border border-gray-100">
                <table className="w-full text-left text-sm">
                  <thead className="bg-[#F5F7FA]">
                    <tr className="text-gray-600">
                      <th className="px-5 py-4">
                        Cliente
                      </th>

                      <th className="px-5 py-4 text-center">
                        Status
                      </th>
                    </tr>
                  </thead>

                  <tbody>
                    {clientes.length === 0 ? (
                      <tr>
                        <td
                          colSpan={2}
                          className="px-5 py-8 text-center text-gray-500"
                        >
                          Nenhum cliente
                          recente.
                        </td>
                      </tr>
                    ) : (
                      clientes
                        .slice(0, 5)
                        .map((cliente) => (
                          <tr
                            key={cliente.id}
                            className="border-t border-gray-100 transition hover:bg-[#F5F7FA]"
                          >
                            <td className="px-5 py-4 font-semibold text-gray-800">
                              {cliente.nome}
                            </td>

                            <td className="px-5 py-4 text-center">
                              <span
                                className={`rounded-full px-3 py-1 text-xs font-bold ${
                                  cliente.status ===
                                  "Ativo"
                                    ? "bg-green-100 text-green-700"
                                    : "bg-yellow-100 text-yellow-700"
                                }`}
                              >
                                {cliente.status}
                              </span>
                            </td>
                          </tr>
                        ))
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          </>
        )}
      </main>
    </>
  );
}