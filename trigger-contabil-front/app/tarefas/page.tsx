"use client";

import { useEffect, useMemo, useState } from "react";
import { Sidebar } from "../../components/Sidebar";
import { Header } from "../../components/Header";
import { apiFetch } from "../../services/api";

import {
  DragDropContext,
  Droppable,
  Draggable,
  DropResult,
} from "@hello-pangea/dnd";

import {
  CheckCircle2,
  CircleDashed,
  Clock3,
  LoaderCircle,
  Search,
  UserRound,
  CalendarDays,
  AlertTriangle,
} from "lucide-react";

import { toast } from "sonner";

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
  if (!data) return "Sem prazo";

  return data.substring(0, 10).split("-").reverse().join("/");
}

function classePrioridade(prioridade?: string | null) {
  const p = String(prioridade || "BAIXA").toUpperCase();

  if (p === "ALTA") {
    return {
      badge: "bg-red-100 text-red-700 border-red-200",
      barra: "bg-red-500",
      texto: "Alta",
    };
  }

  if (p === "MEDIA" || p === "MÉDIA") {
    return {
      badge: "bg-yellow-100 text-yellow-700 border-yellow-200",
      barra: "bg-yellow-500",
      texto: "Média",
    };
  }

  return {
    badge: "bg-blue-100 text-blue-700 border-blue-200",
    barra: "bg-blue-500",
    texto: "Baixa",
  };
}

export default function TarefasPage() {
  const [kanban, setKanban] = useState<KanbanData>(kanbanVazio);
  const [carregando, setCarregando] = useState(true);
  const [busca, setBusca] = useState("");
  const [filtroPrioridade, setFiltroPrioridade] = useState("TODAS");

  async function carregarKanban() {
    try {
      setCarregando(true);

      const data = await apiFetch("/tarefas/kanban");

      setKanban({
        aFazer: Array.isArray(data?.aFazer) ? data.aFazer : [],
        emAndamento: Array.isArray(data?.emAndamento)
          ? data.emAndamento
          : [],
        concluido: Array.isArray(data?.concluido) ? data.concluido : [],
      });
    } catch (error) {
      console.error(error);

      toast.error("Erro ao carregar tarefas.");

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

        toast.success("Tarefa movida com sucesso.");
      }
    } catch (error) {
      console.error(error);

      toast.error("Erro ao mover tarefa.");

      await carregarKanban();
    }
  }

  const kanbanFiltrado = useMemo(() => {
    function filtrar(tarefas: Tarefa[]) {
      return tarefas.filter((tarefa) => {
        const textoBusca = busca.toLowerCase();

        const correspondeBusca =
          tarefa.titulo.toLowerCase().includes(textoBusca) ||
          String(tarefa.descricao || "")
            .toLowerCase()
            .includes(textoBusca) ||
          nomeCliente(tarefa).toLowerCase().includes(textoBusca);

        const prioridade = String(tarefa.prioridade || "BAIXA").toUpperCase();

        const correspondePrioridade =
          filtroPrioridade === "TODAS" || prioridade === filtroPrioridade;

        return correspondeBusca && correspondePrioridade;
      });
    }

    return {
      aFazer: filtrar(kanban.aFazer),
      emAndamento: filtrar(kanban.emAndamento),
      concluido: filtrar(kanban.concluido),
    };
  }, [kanban, busca, filtroPrioridade]);

  const totalTarefas =
    kanban.aFazer.length + kanban.emAndamento.length + kanban.concluido.length;

  function CardResumo({
    titulo,
    valor,
    descricao,
    icone,
  }: {
    titulo: string;
    valor: number;
    descricao: string;
    icone: React.ReactNode;
  }) {
    return (
      <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-500">{titulo}</p>

            <h3 className="mt-2 text-3xl font-bold text-[#172E49]">
              {valor}
            </h3>
          </div>

          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#172E49]/10 text-[#172E49]">
            {icone}
          </div>
        </div>

        <p className="mt-4 text-xs text-gray-500">{descricao}</p>
      </div>
    );
  }

  function SkeletonKanban() {
    return (
      <section className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        {[1, 2, 3].map((item) => (
          <div
            key={item}
            className="min-h-[620px] rounded-3xl border border-gray-100 bg-white p-6 shadow-sm"
          >
            <div className="mb-6 h-8 w-40 animate-pulse rounded bg-gray-200" />

            <div className="space-y-5">
              {[1, 2, 3].map((card) => (
                <div
                  key={card}
                  className="h-44 animate-pulse rounded-2xl bg-gray-100"
                />
              ))}
            </div>
          </div>
        ))}
      </section>
    );
  }

  function CardTarefa({
    tarefa,
    index,
  }: {
    tarefa: Tarefa;
    index: number;
  }) {
    const prioridade = classePrioridade(tarefa.prioridade);

    return (
      <Draggable draggableId={String(tarefa.id)} index={index}>
        {(provided, snapshot) => (
          <article
            ref={provided.innerRef}
            {...provided.draggableProps}
            {...provided.dragHandleProps}
            className={`group relative overflow-hidden rounded-2xl border border-gray-100 bg-white p-5 shadow-sm transition-all duration-200 ${
              snapshot.isDragging
                ? "scale-[1.04] rotate-[1deg] shadow-2xl"
                : "hover:-translate-y-1 hover:shadow-xl"
            }`}
          >
            <div
              className={`absolute left-0 top-0 h-full w-1.5 ${prioridade.barra}`}
            />

            <div className="flex items-start justify-between gap-3 pl-2">
              <div>
                <h3 className="line-clamp-2 text-base font-bold leading-snug text-gray-900">
                  {tarefa.titulo}
                </h3>

                <div className="mt-2 flex items-center gap-2 text-xs text-gray-500">
                  <Clock3 size={14} />
                  <span>Movimente para atualizar o status</span>
                </div>
              </div>

              <span
                className={`rounded-full border px-3 py-1 text-[11px] font-bold uppercase tracking-wide ${prioridade.badge}`}
              >
                {prioridade.texto}
              </span>
            </div>

            {tarefa.descricao && (
              <p className="mt-4 line-clamp-3 pl-2 text-sm leading-relaxed text-gray-500">
                {tarefa.descricao}
              </p>
            )}

            <div className="mt-5 space-y-3 rounded-2xl bg-[#F5F7FA] p-4 text-sm text-gray-700">
              <div className="flex items-center gap-2">
                <UserRound size={16} className="text-[#172E49]" />
                <span className="line-clamp-1">{nomeCliente(tarefa)}</span>
              </div>

              <div className="flex items-center gap-2">
                <CalendarDays size={16} className="text-[#172E49]" />
                <span>{formatarData(tarefa.dataLimite)}</span>
              </div>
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
    descricao,
    icone,
    cor,
    fundo,
    borda,
  }: {
    droppableId: ColunaId;
    titulo: string;
    tarefas: Tarefa[];
    descricao: string;
    icone: React.ReactNode;
    cor: string;
    fundo: string;
    borda: string;
  }) {
    return (
      <section
        className={`flex min-h-[640px] flex-col rounded-3xl border ${borda} ${fundo} p-5 shadow-sm`}
      >
        <div className="mb-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div
              className={`flex h-11 w-11 items-center justify-center rounded-2xl bg-white shadow-sm ${cor}`}
            >
              {icone}
            </div>

            <div>
              <h2 className="text-lg font-bold text-gray-900">{titulo}</h2>

              <p className="text-xs text-gray-500">{descricao}</p>
            </div>
          </div>

          <span className="rounded-full bg-white px-3 py-1 text-sm font-bold text-[#172E49] shadow-sm">
            {tarefas.length}
          </span>
        </div>

        <Droppable droppableId={droppableId}>
          {(provided, snapshot) => (
            <div
              ref={provided.innerRef}
              {...provided.droppableProps}
              className={`flex-1 rounded-2xl p-2 transition ${
                snapshot.isDraggingOver
                  ? "bg-white/80 ring-2 ring-[#172E49]/20"
                  : "bg-white/30"
              }`}
            >
              <div className="max-h-[560px] space-y-5 overflow-y-auto pr-1">
                {tarefas.map((tarefa, index) => (
                  <CardTarefa
                    key={tarefa.id}
                    tarefa={tarefa}
                    index={index}
                  />
                ))}

                {provided.placeholder}

                {tarefas.length === 0 && (
                  <div className="flex min-h-[180px] flex-col items-center justify-center rounded-2xl border border-dashed border-gray-300 bg-white/70 p-6 text-center">
                    <CircleDashed size={28} className="mb-3 text-gray-400" />

                    <p className="text-sm font-semibold text-gray-600">
                      Nenhuma tarefa aqui
                    </p>

                    <p className="mt-1 text-xs text-gray-400">
                      Arraste uma tarefa para esta coluna.
                    </p>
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

      <main className="ml-[260px] min-h-screen bg-[#F5F7FA] p-8 xl:p-12">
        <Header
          title="Tarefas"
          subtitle="Acompanhamento de tarefas internas no modelo Kanban"
        />

        <section className="mb-8 grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-4">
          <CardResumo
            titulo="Total de tarefas"
            valor={totalTarefas}
            descricao="Quantidade geral cadastrada"
            icone={<CircleDashed size={24} />}
          />

          <CardResumo
            titulo="A fazer"
            valor={kanban.aFazer.length}
            descricao="Demandas ainda não iniciadas"
            icone={<AlertTriangle size={24} />}
          />

          <CardResumo
            titulo="Em andamento"
            valor={kanban.emAndamento.length}
            descricao="Tarefas em execução"
            icone={<LoaderCircle size={24} />}
          />

          <CardResumo
            titulo="Concluídas"
            valor={kanban.concluido.length}
            descricao="Tarefas finalizadas"
            icone={<CheckCircle2 size={24} />}
          />
        </section>

        <section className="mb-8 flex flex-col gap-4 rounded-3xl border border-gray-100 bg-white p-5 shadow-sm xl:flex-row xl:items-center xl:justify-between">
          <div>
            <h2 className="text-lg font-bold text-[#172E49]">
              Quadro de tarefas
            </h2>

            <p className="text-sm text-gray-500">
              Arraste os cards entre as colunas para atualizar o andamento.
            </p>
          </div>

          <div className="flex flex-col gap-3 md:flex-row">
            <div className="relative">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <input
                value={busca}
                onChange={(event) => setBusca(event.target.value)}
                placeholder="Buscar tarefa, cliente..."
                className="h-11 w-full rounded-xl border border-gray-200 bg-[#F5F7FA] pl-10 pr-4 text-sm outline-none transition focus:border-[#172E49] md:w-72"
              />
            </div>

            <select
              value={filtroPrioridade}
              onChange={(event) => setFiltroPrioridade(event.target.value)}
              className="h-11 rounded-xl border border-gray-200 bg-[#F5F7FA] px-4 text-sm text-gray-700 outline-none transition focus:border-[#172E49]"
            >
              <option value="TODAS">Todas as prioridades</option>
              <option value="ALTA">Alta</option>
              <option value="MEDIA">Média</option>
              <option value="BAIXA">Baixa</option>
            </select>
          </div>
        </section>

        {carregando ? (
          <SkeletonKanban />
        ) : (
          <DragDropContext onDragEnd={onDragEnd}>
            <section className="grid grid-cols-1 gap-6 xl:grid-cols-3">
              <ColunaKanban
                droppableId="aFazer"
                titulo="A fazer"
                descricao="Demandas pendentes"
                tarefas={kanbanFiltrado.aFazer}
                icone={<CircleDashed size={22} />}
                cor="text-red-600"
                fundo="bg-red-50/80"
                borda="border-red-100"
              />

              <ColunaKanban
                droppableId="emAndamento"
                titulo="Em andamento"
                descricao="Atividades em execução"
                tarefas={kanbanFiltrado.emAndamento}
                icone={<LoaderCircle size={22} />}
                cor="text-yellow-600"
                fundo="bg-yellow-50/80"
                borda="border-yellow-100"
              />

              <ColunaKanban
                droppableId="concluido"
                titulo="Concluído"
                descricao="Tarefas finalizadas"
                tarefas={kanbanFiltrado.concluido}
                icone={<CheckCircle2 size={22} />}
                cor="text-green-600"
                fundo="bg-green-50/80"
                borda="border-green-100"
              />
            </section>
          </DragDropContext>
        )}
      </main>
    </>
  );
}