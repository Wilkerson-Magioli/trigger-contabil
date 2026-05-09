"use client";

import { useEffect, useState } from "react";
import { Sidebar } from "../../components/Sidebar";
import { Header } from "../../components/Header";
import { apiFetch } from "../../services/api";

type StatusTarefa = "A_FAZER" | "EM_ANDAMENTO" | "CONCLUIDO";

type Tarefa = {
  id: number;
  titulo: string;
  descricao?: string | null;
  status: StatusTarefa;
  prioridade?: string | null;
  dataLimite?: string | null;
  cliente?: {
    nome?: string;
    razaoSocial?: string;
    nomeFantasia?: string;
  } | null;
};

type KanbanData = {
  aFazer: Tarefa[];
  emAndamento: Tarefa[];
  concluido: Tarefa[];
};

const kanbanVazio: KanbanData = {
  aFazer: [],
  emAndamento: [],
  concluido: [],
};

function nomeCliente(tarefa: Tarefa) {
  return (
    tarefa.cliente?.nome ||
    tarefa.cliente?.razaoSocial ||
    tarefa.cliente?.nomeFantasia ||
    "Cliente não informado"
  );
}

function formatarData(data?: string | null) {
  if (!data) return "-";
  return data.substring(0, 10).split("-").reverse().join("/");
}

export default function TarefasPage() {
  const [kanban, setKanban] = useState<KanbanData>(kanbanVazio);
  const [mensagem, setMensagem] = useState("");
  const [carregando, setCarregando] = useState(true);

  async function carregarKanban() {
    try {
      setCarregando(true);
      setMensagem("");

      const data = await apiFetch("/tarefas/kanban");

      setKanban({
        aFazer: Array.isArray(data?.aFazer) ? data.aFazer : [],
        emAndamento: Array.isArray(data?.emAndamento) ? data.emAndamento : [],
        concluido: Array.isArray(data?.concluido) ? data.concluido : [],
      });
    } catch (error) {
      console.error(error);
      setMensagem("Erro ao carregar tarefas do Kanban.");
      setKanban(kanbanVazio);
    } finally {
      setCarregando(false);
    }
  }

  useEffect(() => {
    carregarKanban();
  }, []);

  async function moverTarefa(id: number, status: StatusTarefa) {
    try {
      await apiFetch(`/tarefas/${id}/mover`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });

      await carregarKanban();
      setMensagem("Tarefa movida com sucesso.");
    } catch (error) {
      console.error(error);
      setMensagem("Erro ao mover tarefa.");
    }
  }

  function CardTarefa({ tarefa }: { tarefa: Tarefa }) {
    return (
      <article className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
        <h3 className="text-base font-bold leading-snug text-black">
          {tarefa.titulo}
        </h3>

        {tarefa.descricao && (
          <p className="mt-2 text-sm text-gray-500">{tarefa.descricao}</p>
        )}

        <div className="mt-4 space-y-1 text-sm text-gray-700">
          <p>Cliente: {nomeCliente(tarefa)}</p>
          <p>Vencimento: {formatarData(tarefa.dataLimite)}</p>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {tarefa.status !== "A_FAZER" && (
            <button
              type="button"
              onClick={() => moverTarefa(tarefa.id, "A_FAZER")}
              className="rounded-md border border-red-300 px-3 py-1 text-xs font-semibold text-red-700 hover:bg-red-50"
            >
              A fazer
            </button>
          )}

          {tarefa.status !== "EM_ANDAMENTO" && (
            <button
              type="button"
              onClick={() => moverTarefa(tarefa.id, "EM_ANDAMENTO")}
              className="rounded-md border border-yellow-300 px-3 py-1 text-xs font-semibold text-yellow-700 hover:bg-yellow-50"
            >
              Em andamento
            </button>
          )}

          {tarefa.status !== "CONCLUIDO" && (
            <button
              type="button"
              onClick={() => moverTarefa(tarefa.id, "CONCLUIDO")}
              className="rounded-md border border-green-300 px-3 py-1 text-xs font-semibold text-green-700 hover:bg-green-50"
            >
              Concluir
            </button>
          )}
        </div>
      </article>
    );
  }

  function ColunaKanban({
    titulo,
    tarefas,
    corTitulo,
    fundo,
    borda,
    bolinha,
  }: {
    titulo: string;
    tarefas: Tarefa[];
    corTitulo: string;
    fundo: string;
    borda: string;
    bolinha: string;
  }) {
    return (
      <section
        className={`min-h-[560px] rounded-xl border ${borda} ${fundo} p-6 shadow-sm`}
      >
        <div className="mb-6 flex items-center justify-between">
          <h2 className={`text-xl font-bold ${corTitulo}`}>{titulo}</h2>
          <span className={`h-3 w-3 rounded-full ${bolinha}`} />
        </div>

        <div className="space-y-5">
          {tarefas.length === 0 ? (
            <div className="rounded-xl border border-dashed border-gray-300 bg-white/70 p-5 text-center text-sm text-gray-500">
              Nenhuma tarefa nesta coluna.
            </div>
          ) : (
            tarefas.map((tarefa) => (
              <CardTarefa key={tarefa.id} tarefa={tarefa} />
            ))
          )}
        </div>
      </section>
    );
  }

  return (
    <>
      <Sidebar />

      <main className="ml-[260px] min-h-screen bg-white p-12">
        <Header title="Tarefas" subtitle="Acompanhamento de tarefas internas" />

        {mensagem && (
          <div className="mb-5 rounded-md bg-[#F5F7FA] p-3 text-sm font-semibold text-[#172E49]">
            {mensagem}
          </div>
        )}

        {carregando ? (
          <div className="rounded-xl border border-gray-200 bg-white p-8 text-center text-sm text-gray-500 shadow-sm">
            Carregando tarefas...
          </div>
        ) : (
          <section className="grid grid-cols-3 gap-6">
            <ColunaKanban
              titulo="A fazer"
              tarefas={kanban.aFazer}
              corTitulo="text-red-700"
              fundo="bg-red-50"
              borda="border-red-200"
              bolinha="bg-red-500"
            />

            <ColunaKanban
              titulo="Em andamento"
              tarefas={kanban.emAndamento}
              corTitulo="text-yellow-700"
              fundo="bg-yellow-50"
              borda="border-yellow-200"
              bolinha="bg-yellow-500"
            />

            <ColunaKanban
              titulo="Concluído"
              tarefas={kanban.concluido}
              corTitulo="text-green-700"
              fundo="bg-green-50"
              borda="border-green-200"
              bolinha="bg-green-500"
            />
          </section>
        )}
      </main>
    </>
  );
}