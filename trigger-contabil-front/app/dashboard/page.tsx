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

import { Sidebar } from "../../components/Sidebar";
import { Header } from "../../components/Header";
import { apiFetch } from "../../services/api";

type Cliente = {
  id: string;
  nome: string;
  status?: string;
};

type CardResumo = {
  label: string;
  value: number | string;
  color: string;
  bg: string;
  border: string;
};

const tarefasResumo = {
  total: 7,
  aFazer: 3,
  emAndamento: 2,
  concluidas: 2,
};

const clientesFallback: Cliente[] = [
  { id: "1", nome: "Empresa ABC Ltda.", status: "Ativo" },
  { id: "2", nome: "ARBAS Ltda.", status: "Ativo" },
  { id: "3", nome: "Top Brasil Ltda.", status: "Inativo" },
];

function DashboardCard({ label, value, color, bg, border }: CardResumo) {
  return (
    <div className={`rounded-xl border ${border} ${bg} p-6 shadow-sm`}>
      <p className={`text-sm font-semibold ${color}`}>{label}</p>
      <p className="mt-3 text-3xl font-bold text-[#111827]">{value}</p>
    </div>
  );
}

export default function DashboardPage() {
  const [clientes, setClientes] = useState<Cliente[]>(clientesFallback);
  const [loading, setLoading] = useState(true);

  async function carregarClientes() {
    try {
      const clientesApi = await apiFetch("/clientes");

      if (Array.isArray(clientesApi) && clientesApi.length > 0) {
        const formatados: Cliente[] = clientesApi.map((item) => ({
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

        setClientes(formatados);
      } else {
        setClientes(clientesFallback);
      }
    } catch {
      setClientes(clientesFallback);
    }

    setLoading(false);
  }

  useEffect(() => {
    carregarClientes();
  }, []);

  const clientesAtivos = clientes.filter(
    (cliente) => cliente.status === "Ativo"
  ).length;

  const cards: CardResumo[] = [
    {
      label: "Clientes cadastrados",
      value: loading ? "..." : clientes.length,
      color: "text-[#172E49]",
      bg: "bg-blue-50",
      border: "border-blue-200",
    },
    {
      label: "Clientes ativos",
      value: loading ? "..." : clientesAtivos,
      color: "text-green-700",
      bg: "bg-green-50",
      border: "border-green-200",
    },
    {
      label: "Tarefas abertas",
      value: tarefasResumo.aFazer + tarefasResumo.emAndamento,
      color: "text-yellow-700",
      bg: "bg-yellow-50",
      border: "border-yellow-200",
    },
    {
      label: "Tarefas concluídas",
      value: tarefasResumo.concluidas,
      color: "text-red-700",
      bg: "bg-red-50",
      border: "border-red-200",
    },
  ];

  const graficoData = [
    {
      nome: "Clientes",
      valor: clientes.length,
      cor: "#172E49",
    },
    {
      nome: "Ativos",
      valor: clientesAtivos,
      cor: "#22C55E",
    },
    {
      nome: "Abertas",
      valor: tarefasResumo.aFazer + tarefasResumo.emAndamento,
      cor: "#EAB308",
    },
    {
      nome: "Concluídas",
      valor: tarefasResumo.concluidas,
      cor: "#EF4444",
    },
  ];

  return (
    <>
      <Sidebar />

      <main className="ml-[260px] min-h-screen bg-[#F5F7FA] p-12">
        <Header title="Dashboard" subtitle="Visão geral do sistema" />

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
            <h2 className="text-lg font-bold">Clientes recentes</h2>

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
              {clientes.slice(0, 5).map((cliente) => (
                <tr key={cliente.id} className="bg-gray-50 font-semibold">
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
              ))}
            </tbody>
          </table>
        </section>
      </main>
    </>
  );
}