"use client";

import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";

const dados = [
  { nome: "Clientes ativos", valor: 128, cor: "#172E49" },
  { nome: "Tarefas abertas", valor: 32, cor: "#1F3F63" },
  { nome: "A vencer", valor: 14, cor: "#E6A23C" },
  { nome: "Atrasadas", valor: 3, cor: "#D9534F" },
];

export function DashboardPieChart() {
  return (
    <section className="mx-auto mt-8 max-w-[720px] rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
      <h2 className="mb-5 text-center text-lg font-bold text-[#172E49]">
        Resumo geral do sistema
      </h2>

      <div className="h-[300px]">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={dados}
              dataKey="valor"
              nameKey="nome"
              outerRadius={100}
              label
            >
              {dados.map((item) => (
                <Cell key={item.nome} fill={item.cor} />
              ))}
            </Pie>

            <Tooltip />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}