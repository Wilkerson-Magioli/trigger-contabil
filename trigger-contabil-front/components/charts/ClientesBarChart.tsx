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

type Cliente = {
  id: string;
  nome: string;
  cnpj: string;
  regime: string;
  email?: string;
  telefone?: string;
  status: "Ativo" | "Inativo";
};

type Props = {
  clientes: Cliente[];
};

function normalizarRegime(regime: string) {
  return String(regime || "Empresa").toLowerCase();
}

export function ClientesBarChart({ clientes }: Props) {
  const simples = clientes.filter(
    (cliente) =>
      cliente.status === "Ativo" &&
      normalizarRegime(cliente.regime).includes("simples")
  ).length;

  const lucroPresumido = clientes.filter(
    (cliente) =>
      cliente.status === "Ativo" &&
      normalizarRegime(cliente.regime).includes("lucro")
  ).length;

  const tributario = clientes.filter(
    (cliente) =>
      cliente.status === "Ativo" &&
      normalizarRegime(cliente.regime).includes("tribut")
  ).length;

  const outrosAtivos = clientes.filter((cliente) => {
    const regime = normalizarRegime(cliente.regime);

    return (
      cliente.status === "Ativo" &&
      !regime.includes("simples") &&
      !regime.includes("lucro") &&
      !regime.includes("tribut")
    );
  }).length;

  const inativos = clientes.filter(
    (cliente) => cliente.status === "Inativo"
  ).length;

  const dados = [
    { regime: "Simples", quantidade: simples, cor: "#172E49" },
    { regime: "Lucro Pres.", quantidade: lucroPresumido, cor: "#1F3F63" },
    { regime: "Tributário", quantidade: tributario, cor: "#E6A23C" },
    { regime: "Outros", quantidade: outrosAtivos, cor: "#6B7280" },
    { regime: "Inativos", quantidade: inativos, cor: "#D9534F" },
  ];

  return (
    <section className="mx-auto mt-8 max-w-[820px] rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
      <h2 className="mb-5 text-center text-lg font-bold text-[#172E49]">
        Clientes por regime
      </h2>

      <div className="h-[280px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={dados}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="regime" />
            <YAxis allowDecimals={false} />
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