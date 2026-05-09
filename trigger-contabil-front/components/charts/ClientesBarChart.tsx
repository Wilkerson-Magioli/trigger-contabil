"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  Cell,
} from "recharts";

const dados = [
  { regime: "Simples", quantidade: 18, cor: "#172E49" },
  { regime: "Lucro Pres.", quantidade: 9, cor: "#1F3F63" },
  { regime: "Tributário", quantidade: 6, cor: "#E6A23C" },
  { regime: "Inativos", quantidade: 3, cor: "#D9534F" },
];

export function ClientesBarChart() {
  return (
    <section className="mx-auto mt-8 max-w-[720px] rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
      <h2 className="mb-5 text-center text-lg font-bold text-[#172E49]">
        Clientes por regime
      </h2>

      <div className="h-[280px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={dados}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="regime" />
            <YAxis />
            <Tooltip />

            <Bar dataKey="quantidade" radius={[8, 8, 0, 0]}>
              {dados.map((item) => (
                <Cell key={item.regime} fill={item.cor} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}