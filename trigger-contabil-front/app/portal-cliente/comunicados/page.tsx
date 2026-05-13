"use client";

import { useEffect, useState } from "react";
import { PortalClienteSidebar } from "../../../components/PortalClienteSidebar";
import { Header } from "../../../components/Header";
import { apiFetch } from "../../../services/api";

type Comunicado = {
  id: number;
  titulo: string;
  mensagem: string;
  publico: string;
  status: string;
  criadoEm: string;
};

export default function PortalClienteComunicadosPage() {
  const [comunicados, setComunicados] = useState<Comunicado[]>([]);
  const [mensagem, setMensagem] = useState("");
  const [carregando, setCarregando] = useState(true);

  async function carregarComunicados() {
    try {
      setCarregando(true);

      const data = await apiFetch("/portal-cliente/comunicados");

      setComunicados(
        Array.isArray(data?.comunicados) ? data.comunicados : []
      );

      setMensagem("");
    } catch (error) {
      console.error(error);
      setMensagem("Erro ao carregar comunicados.");
    } finally {
      setCarregando(false);
    }
  }

  useEffect(() => {
    carregarComunicados();
  }, []);

  function formatarData(data?: string) {
    if (!data) return "-";
    return data.substring(0, 10).split("-").reverse().join("/");
  }

  function formatarPublico(publico: string) {
    if (publico === "TODOS_CLIENTES") return "Todos os clientes";
    if (publico === "PESSOA_FISICA") return "Pessoa Física";
    if (publico === "PESSOA_JURIDICA") return "Pessoa Jurídica";
    if (publico === "EMPRESAS") return "Pessoa Jurídica";

    return publico;
  }

  return (
    <>
      <PortalClienteSidebar />

      <main className="ml-[260px] min-h-screen bg-[#F5F7FA] p-12">
        <Header
          title="Comunicados"
          subtitle="Veja os comunicados enviados pelo escritório"
        />

        {mensagem && (
          <div className="mb-5 rounded-md bg-white p-3 text-sm font-semibold text-[#172E49] shadow-sm">
            {mensagem}
          </div>
        )}

        <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
          <h2 className="mb-4 text-lg font-bold text-[#172E49]">
            Comunicados recebidos
          </h2>

          {carregando ? (
            <p className="text-sm text-gray-500">
              Carregando comunicados...
            </p>
          ) : comunicados.length === 0 ? (
            <p className="text-sm text-gray-500">
              Nenhum comunicado encontrado.
            </p>
          ) : (
            <div className="space-y-4">
              {comunicados.map((item) => (
                <article
                  key={item.id}
                  className="rounded-lg border border-gray-200 bg-[#F9FAFB] p-5"
                >
                  <div className="mb-3 flex items-center justify-between">
                    <h3 className="text-lg font-bold text-[#172E49]">
                      {item.titulo}
                    </h3>

                    <span className="text-xs font-semibold text-gray-500">
                      {formatarData(item.criadoEm)}
                    </span>
                  </div>

                  <p className="mb-4 text-sm text-gray-700">
                    {item.mensagem}
                  </p>

                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-green-700">
                      {formatarPublico(item.publico)}
                    </span>

                    <span className="text-xs font-semibold text-[#172E49]">
                      {item.status}
                    </span>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </main>
    </>
  );
}