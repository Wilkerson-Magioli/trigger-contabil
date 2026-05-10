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

import { Sidebar } from "../../components/Sidebar";
import { Header } from "../../components/Header";
import { apiFetch } from "../../services/api";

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
};

function DashboardCard({
  label,
  value,
  color,
  bg,
  border,
}: CardResumo) {
  return (
    <div className={`rounded-xl border ${border} ${bg} p-6 shadow-sm`}>
      <p className={`text-sm font-semibold ${color}`}>{label}</p>

      <p className="mt-3 text-3xl font-bold text-[#111827]">
        {value}
      </p>
    </div>
  );
}

export default function DashboardPage() {
  const [clientes, setClientes] = useState<Cliente[]>([]);

  const [cardsResumo, setCardsResumo] = useState<CardsResumo>({
    clientesCadastrados: 0,
    clientesAtivos: 0,
    tarefasAbertas: 0,
    tarefasConcluidas: 0,
  });

  const [loading, setLoading] = useState(true);
  const [erro, setErro] = useState("");

  async function carregarDashboard() {
    try {
      setLoading(true);
      setErro("");

      const data = await apiFetch("/dashboard/resumo");

      setCardsResumo({
        clientesCadastrados: data?.cards?.clientesCadastrados || 0,
        clientesAtivos: data?.cards?.clientesAtivos || 0,
        tarefasAbertas: data?.cards?.tarefasAbertas || 0,
        tarefasConcluidas: data?.cards?.tarefasConcluidas || 0,
      });

      const clientesApi = Array.isArray(data?.clientesRecentes)
        ? data.clientesRecentes
        : [];

      const clientesFormatados: Cliente[] = clientesApi.map((item: any) => ({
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
      console.error("Erro ao carregar dashboard:", error);

      setErro(
        error instanceof Error
          ? error.message
          : "Erro ao carregar dashboard"
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    carregarDashboard();
  }, []);

  const cards: CardResumo[] = [
    {
      label: "Clientes cadastrados",
      value: loading ? "..." : cardsResumo.clientesCadastrados,
      color: "text-[#172E49]",
      bg: "bg-blue-50",
      border: "border-blue-200",
    },
    {
      label: "Clientes ativos",
      value: loading ? "..." : cardsResumo.clientesAtivos,
      color: "text-green-700",
      bg: "bg-green-50",
      border: "border-green-200",
    },
    {
      label: "Tarefas abertas",
      value: loading ? "..." : cardsResumo.tarefasAbertas,
      color: "text-yellow-700",
      bg: "bg-yellow-50",
      border: "border-yellow-200",
    },
    {
      label: "Tarefas concluídas",
      value: loading ? "..." : cardsResumo.tarefasConcluidas,
      color: "text-red-700",
      bg: "bg-red-50",
      border: "border-red-200",
    },
  ];

  const graficoData = [
    {
      nome: "Clientes",
      valor: cardsResumo.clientesCadastrados,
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
      valor: cardsResumo.tarefasConcluidas,
      cor: "#EF4444",
    },
  ];

  return (
    <>
      <Sidebar />

      <main className="ml-[260px] min-h-screen bg-[#F5F7FA] p-12">
        <Header
          title="Dashboard"
          subtitle="Visão geral do sistema"
        />

        {erro && (
          <div className="mb-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
            {erro}
          </div>
        )}

        <div className="mb-8">
          <h1 className="text-3xl font-bold text-[#172E49]">
            Bem-vindo ao Trigger Contábil
          </h1>

          <p className="mt-2 text-gray-600">
            Gerencie clientes, documentos, tarefas e financeiro em um único sistema.
          </p>
        </div>

        <section className="grid grid-cols-4 gap-5">
          {cards.map((card) => (
            <DashboardCard
              key={card.label}
              label={card.label}
              value={card.value}
              color={card.color}
              bg={card.bg}
              border={card.border}
            />
          ))}
        </section>

        <section className="mt-10 rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
          <div className="mb-6">
            <h2 className="text-xl font-bold text-[#172E49]">
              Resumo do sistema
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Clientes e tarefas cadastradas no Trigger Contábil
            </p>
          </div>

          <div className="h-[320px] min-h-[320px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={graficoData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="nome" />
                <YAxis allowDecimals={false} />
                <Tooltip />

                <Bar dataKey="valor" radius={[8, 8, 0, 0]}>
                  {graficoData.map((item) => (
                    <Cell key={item.nome} fill={item.cor} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="mt-10 rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
          <div className="mb-5 flex items-center justify-between border-b pb-4">
            <h2 className="text-lg font-bold">
              Clientes recentes
            </h2>

            <a
              href="/clientes"
              className="text-sm font-semibold text-[#172E49] hover:underline"
            >
              Ver todos
            </a>
          </div>

          <table className="w-full text-center text-sm">
            <thead>
              <tr className="text-gray-600">
                <th className="py-4">Cliente</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={2} className="py-8 text-gray-500">
                    Carregando clientes...
                  </td>
                </tr>
              ) : clientes.length === 0 ? (
                <tr>
                  <td colSpan={2} className="py-8 text-gray-500">
                    Nenhum cliente recente.
                  </td>
                </tr>
              ) : (
                clientes.slice(0, 5).map((cliente) => (
                  <tr
                    key={cliente.id}
                    className="bg-gray-50 font-semibold"
                  >
                    <td className="border-b-8 border-white py-4">
                      {cliente.nome}
                    </td>

                    <td
                      className={`border-b-8 border-white ${
                        cliente.status === "Ativo"
                          ? "text-green-600"
                          : "text-yellow-600"
                      }`}
                    >
                      {cliente.status}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </section>
      </main>
    </>
  );
}