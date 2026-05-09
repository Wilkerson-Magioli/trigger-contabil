"use client";

import { useState } from "react";
import { Sidebar } from "../../components/Sidebar";
import { Header } from "../../components/Header";
import { apiFetch } from "../../services/api";

type Comunicado = {
  id: string;
  titulo: string;
  publico: string;
  data: string;
  status: "Enviado" | "Rascunho";
};

const comunicadosIniciais: Comunicado[] = [
  {
    id: "1",
    titulo: "Mudança tributária 2026",
    publico: "Todos clientes",
    data: "19/04/26",
    status: "Enviado",
  },
  {
    id: "2",
    titulo: "Documentos IRPF",
    publico: "Pessoa Física",
    data: "18/04/26",
    status: "Rascunho",
  },
  {
    id: "3",
    titulo: "Prazo Simples Nacional",
    publico: "Empresas",
    data: "20/04/26",
    status: "Enviado",
  },
];

export default function ComunicadosPage() {
  const [modoNovo, setModoNovo] = useState(false);
  const [mostrarFiltro, setMostrarFiltro] = useState(false);
  const [filtro, setFiltro] = useState("Todos os clientes");

  const [titulo, setTitulo] = useState("");
  const [mensagem, setMensagem] = useState("");
  const [publico, setPublico] = useState("Todos os clientes");
  const [sucesso, setSucesso] = useState("");

  const comunicadosFiltrados = comunicadosIniciais.filter((item) => {
    if (filtro === "Todos os clientes") return true;
    if (filtro === "Pessoa Jurídica") {
      return item.publico === "Empresas" || item.publico === "Pessoa Jurídica";
    }
    return item.publico === filtro;
  });

  async function enviarComunicado(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSucesso("");

    await apiFetch("/comunicados", {
      method: "POST",
      body: JSON.stringify({
        titulo,
        mensagem,
        publico,
      }),
    }).catch(() => null);

    setTitulo("");
    setMensagem("");
    setPublico("Todos os clientes");
    setSucesso("Comunicado enviado com sucesso.");

    setTimeout(() => {
      setModoNovo(false);
      setSucesso("");
    }, 1200);
  }

  function corStatus(status: Comunicado["status"]) {
    if (status === "Enviado") return "text-green-600";
    return "text-blue-600";
  }

  return (
    <>
      <Sidebar />

      <main className="ml-[260px] min-h-screen bg-white p-12">
        <Header
          title="Comunicados"
          subtitle="Gerencie e envie comunicados para seus clientes"
        />

        {!modoNovo ? (
          <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
            <div className="mb-4 flex items-center justify-between border-b pb-4">
              <h2 className="text-lg font-bold">Lista de comunicados</h2>

              <div className="relative flex gap-4">
                <button
                  type="button"
                  onClick={() => setModoNovo(true)}
                  className="rounded-md bg-[#172E49] px-5 py-2 text-sm font-semibold text-white hover:bg-[#1F3F63]"
                >
                  + Novo comunicado
                </button>

                <button
                  type="button"
                  onClick={() => setMostrarFiltro(!mostrarFiltro)}
                  className="rounded-md border border-[#172E49] px-8 py-2 text-sm font-semibold text-[#172E49] hover:bg-[#F5F7FA]"
                >
                  Filtrar
                </button>

                {mostrarFiltro && (
                  <div className="absolute right-0 top-12 z-10 w-56 rounded-lg border border-gray-200 bg-white p-2 shadow-md">
                    {[
                      "Pessoa Física",
                      "Pessoa Jurídica",
                      "Todos os clientes",
                    ].map((opcao) => (
                      <button
                        key={opcao}
                        type="button"
                        onClick={() => {
                          setFiltro(opcao);
                          setMostrarFiltro(false);
                        }}
                        className={`block w-full rounded-md px-4 py-2 text-left text-sm hover:bg-[#F5F7FA] ${
                          filtro === opcao
                            ? "font-bold text-[#172E49]"
                            : "text-gray-700"
                        }`}
                      >
                        {opcao}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <table className="w-full text-center text-sm">
              <thead>
                <tr className="text-gray-600">
                  <th className="py-4">Título</th>
                  <th>Público</th>
                  <th>Data</th>
                  <th>Status</th>
                  <th>Ações</th>
                </tr>
              </thead>

              <tbody>
                {comunicadosFiltrados.map((item) => (
                  <tr key={item.id} className="bg-gray-50 font-semibold">
                    <td className="border-b-8 border-white py-4">
                      {item.titulo}
                    </td>

                    <td className="border-b-8 border-white">
                      {item.publico}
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
                        Editar
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <p className="mt-4 text-sm text-gray-500">
              Filtro atual:{" "}
              <span className="font-semibold text-[#172E49]">{filtro}</span>
            </p>
          </section>
        ) : (
          <form
            onSubmit={enviarComunicado}
            className="mx-auto max-w-[720px] rounded-xl border border-gray-200 bg-white p-6 shadow-sm"
          >
            <div className="mb-6 flex items-center justify-between border-b pb-4">
              <h2 className="text-lg font-bold">Novo comunicado</h2>

              <button
                type="button"
                onClick={() => setModoNovo(false)}
                className="rounded-md border border-[#172E49] px-5 py-2 text-sm font-semibold text-[#172E49] hover:bg-[#F5F7FA]"
              >
                Voltar
              </button>
            </div>

            {sucesso && (
              <p className="mb-4 rounded-md bg-green-100 p-3 text-sm font-semibold text-green-700">
                {sucesso}
              </p>
            )}

            <label className="text-sm font-bold">Título</label>
            <input
              value={titulo}
              onChange={(e) => setTitulo(e.target.value)}
              className="mb-4 mt-2 w-full rounded-md border border-gray-300 px-4 py-3 outline-none focus:border-[#172E49]"
              required
            />

            <label className="text-sm font-bold">Público</label>
            <select
              value={publico}
              onChange={(e) => setPublico(e.target.value)}
              className="mb-4 mt-2 w-full rounded-md border border-gray-300 px-4 py-3 outline-none focus:border-[#172E49]"
            >
              <option>Todos os clientes</option>
              <option>Pessoa Física</option>
              <option>Pessoa Jurídica</option>
            </select>

            <label className="text-sm font-bold">Mensagem</label>
            <textarea
              value={mensagem}
              onChange={(e) => setMensagem(e.target.value)}
              className="mb-5 mt-2 h-40 w-full rounded-md border border-gray-300 px-4 py-3 outline-none focus:border-[#172E49]"
              required
            />

            <button
              type="submit"
              className="w-full rounded-md bg-[#172E49] py-3 font-semibold text-white hover:bg-[#1F3F63]"
            >
              Enviar comunicado
            </button>
          </form>
        )}
      </main>
    </>
  );
}