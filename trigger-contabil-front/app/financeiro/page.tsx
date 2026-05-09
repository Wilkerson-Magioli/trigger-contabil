"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
  CartesianGrid,
} from "recharts";

import { Sidebar } from "../../components/Sidebar";
import { Header } from "../../components/Header";

const cards = [
  {
    titulo: "Recebido",
    valor: "R$ 18.450,00",
    cor: "text-green-600",
  },
  {
    titulo: "A receber",
    valor: "R$ 7.500,00",
    cor: "text-yellow-600",
  },
  {
    titulo: "Atrasado",
    valor: "R$ 12.500,00",
    cor: "text-red-600",
  },
  {
    titulo: "Total",
    valor: "R$ 27.800,00",
    cor: "text-[#172E49]",
  },
];

const financeiro = [
  {
    cliente: "Empresa ABC Ltda.",
    documento: "Contrato Social",
    status: "A receber",
    vencimento: "20/04",
    valor: "R$ 2.500,00",
  },
  {
    cliente: "ARBAS Ltda.",
    documento: "IRPJ",
    status: "Recebido",
    vencimento: "25/04",
    valor: "R$ 1.700,00",
  },
  {
    cliente: "Top Brasil Ltda.",
    documento: "Balanço",
    status: "Atrasado",
    vencimento: "18/04",
    valor: "R$ 3.800,00",
  },
];

const dadosGrafico = [
  { nome: "Recebido", valor: 18450, cor: "#66BB6A" },
  { nome: "A receber", valor: 7500, cor: "#E6A23C" },
  { nome: "Atrasado", valor: 12500, cor: "#D9534F" },
  { nome: "Total", valor: 27800, cor: "#172E49" },
];

function corStatus(status: string) {
  if (status === "Recebido") return "text-green-600";
  if (status === "A receber") return "text-yellow-600";
  return "text-red-600";
}

export default function FinanceiroPage() {
  return (
    <>
      <Sidebar />

      <main className="ml-[260px] min-h-screen bg-white p-12">
        <Header
          title="Financeiro"
          subtitle="Controle financeiro do escritório"
        />

        <section className="mx-auto mb-8 grid max-w-[850px] grid-cols-4 gap-8">
          {cards.map((card) => (
            <div
              key={card.titulo}
              className="rounded-lg border border-gray-200 bg-white p-5 text-center shadow-sm"
            >
              <p className={`font-bold ${card.cor}`}>{card.titulo}</p>
              <strong className="block text-lg">{card.valor}</strong>
            </div>
          ))}
        </section>

        <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
          <div className="mb-4 flex items-center justify-between border-b pb-4">
            <h2 className="text-lg font-bold">Lista de clientes</h2>

            <button className="rounded-md bg-[#172E49] px-5 py-2 text-sm font-semibold text-white hover:bg-[#1F3F63]">
              + Novo documento
            </button>
          </div>

          <table className="w-full text-center text-sm">
            <thead>
              <tr className="text-gray-600">
                <th className="py-4">Cliente</th>
                <th>Documento</th>
                <th>Status</th>
                <th>Vencimento</th>
                <th>Valor</th>
              </tr>
            </thead>

            <tbody>
              {financeiro.map((item) => (
                <tr key={item.cliente} className="bg-gray-50 font-semibold">
                  <td className="border-b-8 border-white py-4">
                    {item.cliente}
                  </td>

                  <td className="border-b-8 border-white">
                    {item.documento}
                  </td>

                  <td
                    className={`border-b-8 border-white ${corStatus(
                      item.status
                    )}`}
                  >
                    {item.status}
                  </td>

                  <td className="border-b-8 border-white">
                    {item.vencimento}
                  </td>

                  <td className="border-b-8 border-white text-[#172E49]">
                    {item.valor}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <section className="mx-auto mt-8 max-w-[720px] rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
          <h2 className="mb-5 text-center text-lg font-bold">
            Resumo Financeiro
          </h2>

          <div className="h-[280px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={dadosGrafico}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="nome" />
                <YAxis />
                <Tooltip />

                <Bar dataKey="valor">
                  {dadosGrafico.map((item) => (
                    <Cell key={item.nome} fill={item.cor} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </main>
    </>
  );
}