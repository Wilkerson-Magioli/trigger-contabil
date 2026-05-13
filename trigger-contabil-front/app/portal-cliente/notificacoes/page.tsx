"use client";

import { useEffect, useState } from "react";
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

export default function PortalClienteNotificacoesPage() {
  const [notificacoes, setNotificacoes] = useState<Notificacao[]>([]);
  const [mensagem, setMensagem] = useState("");

  async function carregarNotificacoes() {
    try {
      const data = await apiFetch("/portal-cliente/notificacoes");

      setNotificacoes(
        Array.isArray(data?.notificacoes) ? data.notificacoes : []
      );
    } catch (error) {
      console.error(error);
      setMensagem("Erro ao carregar notificações.");
    }
  }

  useEffect(() => {
    carregarNotificacoes();
  }, []);

  function formatarData(data: string) {
    if (!data) return "-";
    return data.substring(0, 10).split("-").reverse().join("/");
  }

  return (
    <>
      <PortalClienteSidebar />

      <main className="ml-[260px] min-h-screen bg-[#F5F7FA] p-12">
        <Header
          title="Notificações"
          subtitle="Acompanhe os avisos enviados pelo escritório"
        />

        {mensagem && (
          <div className="mb-5 rounded-md bg-white p-3 text-sm font-semibold text-[#172E49] shadow-sm">
            {mensagem}
          </div>
        )}

        <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
          <h2 className="mb-4 text-lg font-bold text-[#172E49]">
            Minhas notificações
          </h2>

          {notificacoes.length === 0 ? (
            <p className="text-sm text-gray-500">
              Nenhuma notificação encontrada.
            </p>
          ) : (
            <div className="space-y-4">
              {notificacoes.map((item) => (
                <div
                  key={item.id}
                  className="rounded-lg border border-gray-200 bg-[#F9FAFB] p-4"
                >
                  <div className="mb-2 flex items-center justify-between">
                    <span className="font-bold text-[#172E49]">
                      {item.tipo}
                    </span>

                    <span
                      className={`text-sm font-semibold ${
                        item.lida ? "text-green-600" : "text-yellow-600"
                      }`}
                    >
                      {item.lida ? "Lida" : "Não lida"}
                    </span>
                  </div>

                  <p className="text-sm text-gray-700">{item.mensagem}</p>

                  <p className="mt-2 text-xs text-gray-500">
                    {formatarData(item.criadoEm)}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </>
  );
}