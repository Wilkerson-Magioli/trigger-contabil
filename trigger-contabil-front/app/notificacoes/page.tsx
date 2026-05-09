"use client";

import { useEffect, useState } from "react";
import { Sidebar } from "../../components/Sidebar";
import { Header } from "../../components/Header";
import { apiFetch } from "../../services/api";

type Notificacao = {
  id: string;
  tipo: string;
  mensagem: string;
  data: string;
  status: "Lida" | "Não lida";
};

const notificacoesFallback: Notificacao[] = [
  {
    id: "1",
    tipo: "Prazo",
    mensagem: "Documento da ABC vence amanhã",
    data: "19/04",
    status: "Não lida",
  },
  {
    id: "2",
    tipo: "Financeiro",
    mensagem: "Pagamento da ARBAS confirmado",
    data: "18/04",
    status: "Lida",
  },
  {
    id: "3",
    tipo: "Sistema",
    mensagem: "Backup concluído com sucesso",
    data: "20/04",
    status: "Lida",
  },
];

function corStatus(status: Notificacao["status"]) {
  if (status === "Lida") return "text-green-600";
  return "text-yellow-600";
}

export default function NotificacoesPage() {
  const [notificacoes, setNotificacoes] =
    useState<Notificacao[]>(notificacoesFallback);

  useEffect(() => {
    apiFetch("/notificacoes")
      .then((data) => {
        if (!Array.isArray(data) || data.length === 0) {
          setNotificacoes(notificacoesFallback);
          return;
        }

        const notificacoesFormatadas: Notificacao[] = data.map((item) => ({
          id: String(item.id),
          tipo: item.tipo || item.titulo || "Sistema",
          mensagem: item.mensagem || "-",
          data: item.data || item.createdAt || "-",
          status:
            item.status === "Lida" ||
            item.status === "LIDA" ||
            item.lida === true
              ? "Lida"
              : "Não lida",
        }));

        setNotificacoes(notificacoesFormatadas);
      })
      .catch(() => {
        setNotificacoes(notificacoesFallback);
      });
  }, []);

  return (
    <>
      <Sidebar />

      <main className="ml-[260px] min-h-screen bg-white p-12">
        <Header
          title="Notificações"
          subtitle="Acompanhamento de alertas e avisos do sistema"
        />

        <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
          <div className="mb-4 flex items-center justify-between border-b pb-4">
            <h2 className="text-lg font-bold">Lista de notificações</h2>

            <button className="rounded-md bg-[#172E49] px-5 py-2 text-sm font-semibold text-white hover:bg-[#1F3F63]">
              + Nova notificação
            </button>
          </div>

          <table className="w-full text-center text-sm">
            <thead>
              <tr className="text-gray-600">
                <th className="py-4">Tipo</th>
                <th>Mensagem</th>
                <th>Data</th>
                <th>Status</th>
                <th>Ações</th>
              </tr>
            </thead>

            <tbody>
              {notificacoes.map((item) => (
                <tr key={item.id} className="bg-gray-50 font-semibold">
                  <td className="border-b-8 border-white py-4">
                    {item.tipo}
                  </td>

                  <td className="border-b-8 border-white">
                    {item.mensagem}
                  </td>

                  <td className="border-b-8 border-white">
                    {item.data}
                  </td>

                  <td
                    className={`border-b-8 border-white ${corStatus(
                      item.status
                    )}`}
                  >
                    {item.status}
                  </td>

                  <td className="border-b-8 border-white">
                    <button className="font-semibold text-[#172E49] hover:underline">
                      Ver
                    </button>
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