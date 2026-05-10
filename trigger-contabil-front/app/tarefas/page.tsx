"use client";

import { useEffect, useState } from "react";
import { Sidebar } from "../../components/Sidebar";
import { Header } from "../../components/Header";
import { apiFetch } from "../../services/api";

import {
  DragDropContext,
  Droppable,
  Draggable,
  DropResult,
} from "@hello-pangea/dnd";

type StatusTarefa = "A_FAZER" | "EM_ANDAMENTO" | "CONCLUIDO";
type ColunaId = "aFazer" | "emAndamento" | "concluido";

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

const mapaStatus: Record<ColunaId, StatusTarefa> = {
  aFazer: "A_FAZER",
  emAndamento: "EM_ANDAMENTO",
  concluido: "CONCLUIDO",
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

function classePrioridade(prioridade?: string | null) {
  const p = String(prioridade || "BAIXA").toUpperCase();

  if (p === "ALTA") return "bg-red-100 text-red-700";
  if (p === "MEDIA") return "bg-yellow-100 text-yellow-700";
  return "bg-blue-100 text-blue-700";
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
      setMensagem("Erro ao carregar tarefas.");
      setKanban(kanbanVazio);
    } finally {
      setCarregando(false);
    }
  }

  useEffect(() => {
    carregarKanban();
  }, []);

  async function atualizarStatus(tarefaId: number, novoStatus: StatusTarefa) {
    await apiFetch(`/tarefas/${tarefaId}/mover`, {
      method: "PATCH",
      body: JSON.stringify({ status: novoStatus }),
    });
  }

  async function onDragEnd(result: DropResult) {
    const { source, destination, draggableId } = result;

    if (!destination) return;

    const origem = source.droppableId as ColunaId;
    const destino = destination.droppableId as ColunaId;

    if (!mapaStatus[origem] || !mapaStatus[destino]) return;

    const novoKanban: KanbanData = {
      aFazer: [...kanban.aFazer],
      emAndamento: [...kanban.emAndamento],
      concluido: [...kanban.concluido],
    };

    const colunaOrigem = novoKanban[origem];
    const colunaDestino = novoKanban[destino];

    const [tarefaMovida] = colunaOrigem.splice(source.index, 1);

    if (!tarefaMovida) return;

    tarefaMovida.status = mapaStatus[destino];

    colunaDestino.splice(destination.index, 0, tarefaMovida);

    setKanban(novoKanban);

    try {
      if (origem !== destino) {
        await atualizarStatus(Number(draggableId), mapaStatus[destino]);
        setMensagem("Tarefa movida com sucesso.");
      }
    } catch (error) {
      console.error(error);
      setMensagem("Erro ao mover tarefa.");
      await carregarKanban();
    }
  }

  function CardTarefa({
    tarefa,
    index,
  }: {
    tarefa: Tarefa;
    index: number;
  }) {
    return (
      <Draggable draggableId={String(tarefa.id)} index={index}>
        {(provided, snapshot) => (
          <article
            ref={provided.innerRef}
            {...provided.draggableProps}
            {...provided.dragHandleProps}
            className={`rounded-2xl border border-white/60 bg-white p-5 shadow-md transition duration-200 ${
              snapshot.isDragging
                ? "scale-[1.03] shadow-2xl"
                : "hover:-translate-y-1 hover:shadow-xl"
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <h3 className="text-base font-bold leading-snug text-black">
                {tarefa.titulo}
              </h3>

              <span
                className={`rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-wide ${classePrioridade(
                  tarefa.prioridade
                )}`}
              >
                {tarefa.prioridade || "BAIXA"}
              </span>
            </div>

            {tarefa.descricao && (
              <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-gray-500">
                {tarefa.descricao}
              </p>
            )}

            <div className="mt-4 space-y-2 rounded-xl bg-[#F5F7FA] p-3 text-sm text-gray-700">
              <p>
                <span className="font-semibold text-[#172E49]">
                  Cliente:
                </span>{" "}
                {nomeCliente(tarefa)}
              </p>

              <p>
                <span className="font-semibold text-[#172E49]">
                  Vencimento:
                </span>{" "}
                {formatarData(tarefa.dataLimite)}
              </p>
            </div>
          </article>
        )}
      </Draggable>
    );
  }

  function ColunaKanban({
    droppableId,
    titulo,
    tarefas,
    corTitulo,
    fundo,
    borda,
    bolinha,
  }: {
    droppableId: ColunaId;
    titulo: string;
    tarefas: Tarefa[];
    corTitulo: string;
    fundo: string;
    borda: string;
    bolinha: string;
  }) {
    return (
      <section
        className={`min-h-[620px] rounded-2xl border ${borda} ${fundo} p-6 shadow-md`}
      >
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h2 className={`text-xl font-bold ${corTitulo}`}>{titulo}</h2>

            <p className="mt-1 text-sm text-gray-500">
              {tarefas.length} tarefa{tarefas.length === 1 ? "" : "s"}
            </p>
          </div>

          <span className={`h-3 w-3 rounded-full ${bolinha}`} />
        </div>

        <Droppable droppableId={droppableId}>
          {(provided, snapshot) => (
            <div
              ref={provided.innerRef}
              {...provided.droppableProps}
              className={`min-h-[500px] rounded-xl p-2 transition ${
                snapshot.isDraggingOver ? "bg-white/80 ring-2 ring-[#172E49]/20" : ""
              }`}
            >
              <div className="space-y-5">
                {tarefas.map((tarefa, index) => (
                  <CardTarefa
                    key={tarefa.id}
                    tarefa={tarefa}
                    index={index}
                  />
                ))}

                {provided.placeholder}

                {tarefas.length === 0 && (
                  <div className="rounded-xl border border-dashed border-gray-300 bg-white/70 p-5 text-center text-sm text-gray-500">
                    Arraste uma tarefa para esta coluna.
                  </div>
                )}
              </div>
            </div>
          )}
        </Droppable>
      </section>
    );
  }

  return (
    <>
      <Sidebar />

      <main className="ml-[260px] min-h-screen bg-[#F5F7FA] p-12">
        <Header
          title="Tarefas"
          subtitle="Acompanhamento de tarefas internas"
        />

        {mensagem && (
          <div className="mb-5 rounded-md bg-white p-3 text-sm font-semibold text-[#172E49] shadow-sm">
            {mensagem}
          </div>
        )}

        {carregando ? (
          <div className="rounded-xl border border-gray-200 bg-white p-8 text-center text-sm text-gray-500 shadow-sm">
            Carregando tarefas...
          </div>
        ) : (
          <DragDropContext onDragEnd={onDragEnd}>
            <section className="grid grid-cols-3 gap-6">
              <ColunaKanban
                droppableId="aFazer"
                titulo="A fazer"
                tarefas={kanban.aFazer}
                corTitulo="text-red-700"
                fundo="bg-red-50"
                borda="border-red-200"
                bolinha="bg-red-500"
              />

              <ColunaKanban
                droppableId="emAndamento"
                titulo="Em andamento"
                tarefas={kanban.emAndamento}
                corTitulo="text-yellow-700"
                fundo="bg-yellow-50"
                borda="border-yellow-200"
                bolinha="bg-yellow-500"
              />

              <ColunaKanban
                droppableId="concluido"
                titulo="Concluído"
                tarefas={kanban.concluido}
                corTitulo="text-green-700"
                fundo="bg-green-50"
                borda="border-green-200"
                bolinha="bg-green-500"
              />
            </section>
          </DragDropContext>
        )}
      </main>
    </>
  );
}