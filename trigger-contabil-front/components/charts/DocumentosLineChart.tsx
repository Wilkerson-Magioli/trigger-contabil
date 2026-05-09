"use client";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  Legend,
} from "recharts";

const dados = [
  {
    mes: "Jan",
    pendente: 4,
    enviado: 10,
    atrasado: 2,
  },
  {
    mes: "Fev",
    pendente: 5,
    enviado: 12,
    atrasado: 3,
  },
  {
    mes: "Mar",
    pendente: 7,
    enviado: 9,
    atrasado: 4,
  },
  {
    mes: "Abr",
    pendente: 1,
    enviado: 1,
    atrasado: 1,
  },
];

export function DocumentosLineChart() {
  return (
    <section className="mx-auto mt-8 max-w-[720px] rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
      <h2 className="mb-5 text-center text-lg font-bold text-[#172E49]">
        Documentos por status
      </h2>

      <div className="h-[280px]">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={dados}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="mes" />
            <YAxis allowDecimals={false} />
            <Tooltip />
            <Legend />

            <Line
              type="monotone"
              dataKey="pendente"
              name="Pendente"
              stroke="#E6A23C"
              strokeWidth={3}
            />

            <Line
              type="monotone"
              dataKey="enviado"
              name="Enviado"
              stroke="#2E7D32"
              strokeWidth={3}
            />

            <Line
              type="monotone"
              dataKey="atrasado"
              name="Atrasado"
              stroke="#D32F2F"
              strokeWidth={3}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}