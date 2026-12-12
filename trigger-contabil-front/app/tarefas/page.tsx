'use client';

import { useEffect, useMemo, useState } from 'react';
import { Edit3, Trash2 } from 'lucide-react';
import { Sidebar } from '../../components/Sidebar';
import { apiFetch } from '../../services/api';
import {
  ATRASO_BUSCA_MS,
  TAMANHO_MINIMO_BUSCA_CLIENTE,
} from '../../config/ui';
import { ClienteResumo as Cliente, nomeCliente } from '../../types/api';

type StatusTarefa = 'A_FAZER' | 'EM_ANDAMENTO' | 'CONCLUIDO';
type Prioridade = 'BAIXA' | 'MEDIA' | 'ALTA';

type Funcionario = {
  id: number;
  nome: string;
  email?: string;
};

type Tarefa = {
  id: number;
  titulo: string;
  descricao?: string;
  status: StatusTarefa;
  prioridade: Prioridade;
  cliente?: Cliente;
  responsavel?: Funcionario;
};

export default function TarefasPage() {
  const [tarefas, setTarefas] = useState<Tarefa[]>([]);
  const [clientesEncontrados, setClientesEncontrados] = useState<Cliente[]>([]);
  const [buscaCliente, setBuscaCliente] = useState('');
  const [buscandoClientes, setBuscandoClientes] = useState(false);
  const [mostrarClientes, setMostrarClientes] = useState(false);
  const [funcionarios, setFuncionarios] = useState<Funcionario[]>([]);

  const [busca, setBusca] = useState('');
  const [filtroPrioridade, setFiltroPrioridade] = useState('');

  const [modalCriarAberto, setModalCriarAberto] = useState(false);
  const [modalEdicaoAberto, setModalEdicaoAberto] = useState(false);
  const [tarefaEditando, setTarefaEditando] = useState<Tarefa | null>(null);

  const [novaTarefa, setNovaTarefa] = useState({
    titulo: '',
    descricao: '',
    prioridade: 'MEDIA' as Prioridade,
    clienteId: '',
    responsavelId: '',
  });

  const [edicaoTarefa, setEdicaoTarefa] = useState({
    prioridade: 'MEDIA' as Prioridade,
    responsavelId: '',
  });

  async function carregarDados() {
    try {
      const tarefasData = await apiFetch('/tarefas/kanban');

      const tarefasNormalizadas: Tarefa[] = Array.isArray(tarefasData)
        ? tarefasData
        : [
            ...(tarefasData.aFazer || []),
            ...(tarefasData.emAndamento || []),
            ...(tarefasData.concluido || []),
            ...(tarefasData.concluidas || []),
          ];

      let funcionariosData: Funcionario[] = [];

      try {
        const respostaFuncionarios = await apiFetch('/usuarios/funcionarios');

        funcionariosData = Array.isArray(respostaFuncionarios)
          ? respostaFuncionarios
          : respostaFuncionarios?.funcionarios ||
            respostaFuncionarios?.usuarios ||
            respostaFuncionarios?.data ||
            [];
      } catch (error) {
        console.error('Erro ao carregar funcionários:', error);
      }

      const funcionariosDasTarefas = tarefasNormalizadas
        .map((tarefa) => tarefa.responsavel)
        .filter((responsavel): responsavel is Funcionario =>
          Boolean(responsavel)
        );

      const funcionariosUnicos = [
        ...funcionariosData,
        ...funcionariosDasTarefas,
      ].filter(
        (funcionario, index, array) =>
          array.findIndex((item) => item.id === funcionario.id) === index
      );

      setTarefas(tarefasNormalizadas);
      setFuncionarios(funcionariosUnicos);
    } catch (error) {
      console.error('Erro ao carregar tarefas:', error);
    }
  }

  useEffect(() => {
    carregarDados();
  }, []);

  useEffect(() => {
    const termo = buscaCliente.trim();

    if (
      !modalCriarAberto ||
      novaTarefa.clienteId ||
      termo.length < TAMANHO_MINIMO_BUSCA_CLIENTE
    ) {
      setClientesEncontrados([]);
      setBuscandoClientes(false);
      return;
    }

    let consultaAtiva = true;
    const temporizador = window.setTimeout(async () => {
      try {
        setBuscandoClientes(true);
        const resultado = await apiFetch(
          `/clientes/busca?q=${encodeURIComponent(termo)}&limit=20`
        );

        if (consultaAtiva) {
          setClientesEncontrados(Array.isArray(resultado) ? resultado : []);
          setMostrarClientes(true);
        }
      } catch (error) {
        console.error('Erro ao pesquisar clientes:', error);
        if (consultaAtiva) setClientesEncontrados([]);
      } finally {
        if (consultaAtiva) setBuscandoClientes(false);
      }
    }, ATRASO_BUSCA_MS);

    return () => {
      consultaAtiva = false;
      window.clearTimeout(temporizador);
    };
  }, [buscaCliente, modalCriarAberto, novaTarefa.clienteId]);

  function prioridadeClass(prioridade: Prioridade) {
    if (prioridade === 'ALTA') return 'bg-red-100 text-red-700 border-red-200';
    if (prioridade === 'MEDIA') return 'bg-yellow-100 text-yellow-700 border-yellow-200';
    return 'bg-green-100 text-green-700 border-green-200';
  }

  const tarefasFiltradas = useMemo(() => {
    return tarefas.filter((tarefa) => {
      const texto = busca.toLowerCase();

      const encontrouBusca =
        tarefa.titulo.toLowerCase().includes(texto) ||
        nomeCliente(tarefa.cliente).toLowerCase().includes(texto) ||
        String(tarefa.responsavel?.nome || '').toLowerCase().includes(texto);

      const encontrouPrioridade =
        !filtroPrioridade || tarefa.prioridade === filtroPrioridade;

      return encontrouBusca && encontrouPrioridade;
    });
  }, [tarefas, busca, filtroPrioridade]);

  function tarefasPorStatus(status: StatusTarefa) {
    return tarefasFiltradas.filter((tarefa) => tarefa.status === status);
  }

  async function criarTarefa() {
    if (!novaTarefa.titulo.trim()) {
      alert('Informe o título da tarefa.');
      return;
    }

    try {
      await apiFetch('/tarefas', {
        method: 'POST',
        body: JSON.stringify({
          titulo: novaTarefa.titulo,
          descricao: novaTarefa.descricao,
          prioridade: novaTarefa.prioridade,
          status: 'A_FAZER',
          clienteId: novaTarefa.clienteId ? Number(novaTarefa.clienteId) : null,
          responsavelId: novaTarefa.responsavelId
            ? Number(novaTarefa.responsavelId)
            : null,
        }),
      });

      setModalCriarAberto(false);

      setNovaTarefa({
        titulo: '',
        descricao: '',
        prioridade: 'MEDIA',
        clienteId: '',
        responsavelId: '',
      });
      setBuscaCliente('');
      setClientesEncontrados([]);
      setMostrarClientes(false);

      await carregarDados();
    } catch (error) {
      console.error(error);
      alert('Erro ao criar tarefa.');
    }
  }

  async function atualizarStatus(id: number, status: StatusTarefa) {
    try {
      await apiFetch(`/tarefas/${id}`, {
        method: 'PUT',
        body: JSON.stringify({ status }),
      });

      setTarefas((tarefasAtuais) =>
        tarefasAtuais.map((tarefa) =>
          tarefa.id === id ? { ...tarefa, status } : tarefa
        )
      );
    } catch (error) {
      console.error(error);
      await carregarDados();
    }
  }

  async function excluirTarefa(id: number) {
    const confirmar = window.confirm('Deseja excluir esta tarefa?');

    if (!confirmar) return;

    try {
      await apiFetch(`/tarefas/${id}`, {
        method: 'DELETE',
      });

      setTarefas((tarefasAtuais) =>
        tarefasAtuais.filter((tarefa) => tarefa.id !== id)
      );
    } catch (error) {
      console.error(error);
      await carregarDados();
    }
  }

  function abrirEditarTarefa(tarefa: Tarefa) {
    setTarefaEditando(tarefa);

    setEdicaoTarefa({
      prioridade: tarefa.prioridade || 'MEDIA',
      responsavelId: tarefa.responsavel?.id
        ? String(tarefa.responsavel.id)
        : '',
    });

    setModalEdicaoAberto(true);
  }

  async function salvarEdicaoTarefa() {
    if (!tarefaEditando) return;

    try {
      await apiFetch(`/tarefas/${tarefaEditando.id}`, {
        method: 'PUT',
        body: JSON.stringify({
          prioridade: edicaoTarefa.prioridade,
          responsavelId: edicaoTarefa.responsavelId
            ? Number(edicaoTarefa.responsavelId)
            : null,
        }),
      });

      setModalEdicaoAberto(false);
      setTarefaEditando(null);

      await carregarDados();
    } catch (error) {
      console.error(error);
      alert('Erro ao editar tarefa.');
    }
  }

  function onDragStart(event: React.DragEvent<HTMLDivElement>, id: number) {
    event.dataTransfer.setData('tarefaId', String(id));
  }

  function onDrop(event: React.DragEvent<HTMLDivElement>, status: StatusTarefa) {
    event.preventDefault();

    const id = Number(event.dataTransfer.getData('tarefaId'));

    if (id) atualizarStatus(id, status);
  }

  const total = tarefas.length;
  const aFazer = tarefas.filter((t) => t.status === 'A_FAZER').length;
  const emAndamento = tarefas.filter((t) => t.status === 'EM_ANDAMENTO').length;
  const concluidas = tarefas.filter((t) => t.status === 'CONCLUIDO').length;

  const colunas = [
    {
      titulo: 'A fazer',
      subtitulo: 'Demandas pendentes',
      status: 'A_FAZER' as StatusTarefa,
      fundo: 'bg-red-50',
      borda: 'border-red-100',
      faixa: 'border-l-red-400',
    },
    {
      titulo: 'Em andamento',
      subtitulo: 'Atividades em execução',
      status: 'EM_ANDAMENTO' as StatusTarefa,
      fundo: 'bg-yellow-50',
      borda: 'border-yellow-100',
      faixa: 'border-l-yellow-400',
    },
    {
      titulo: 'Concluído',
      subtitulo: 'Tarefas finalizadas',
      status: 'CONCLUIDO' as StatusTarefa,
      fundo: 'bg-green-50',
      borda: 'border-green-100',
      faixa: 'border-l-green-400',
    },
  ];

  return (
    <div className="min-h-screen bg-[#F5F7FA]">
      <Sidebar />

      <main className="ml-[260px] min-h-screen p-8">
        <header className="mb-8">
          <h1 className="text-3xl font-bold text-[#172E49]">Tarefas</h1>

          <p className="text-sm text-gray-600">
            Acompanhamento de tarefas internas no modelo Kanban
          </p>
        </header>

        <section className="mb-8 grid grid-cols-1 gap-5 md:grid-cols-4">
          <CardResumo
            titulo="Total de tarefas"
            valor={total}
            descricao="Quantidade geral cadastrada"
            fundo="bg-blue-50"
            borda="border-blue-100"
            texto="text-blue-700"
          />

          <CardResumo
            titulo="A fazer"
            valor={aFazer}
            descricao="Demandas ainda não iniciadas"
            fundo="bg-red-50"
            borda="border-red-100"
            texto="text-red-700"
          />

          <CardResumo
            titulo="Em andamento"
            valor={emAndamento}
            descricao="Tarefas em execução"
            fundo="bg-yellow-50"
            borda="border-yellow-100"
            texto="text-yellow-700"
          />

          <CardResumo
            titulo="Concluídas"
            valor={concluidas}
            descricao="Tarefas finalizadas"
            fundo="bg-green-50"
            borda="border-green-100"
            texto="text-green-700"
          />
        </section>

        <section className="mb-8 flex flex-col gap-5 rounded-2xl bg-white p-5 shadow-sm lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="text-lg font-bold text-[#172E49]">
              Quadro de tarefas
            </h2>

            <p className="text-sm text-gray-500">
              Arraste os cards entre as colunas para atualizar o andamento.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setModalCriarAberto(true)}
            className="rounded-xl bg-[#172E49] px-6 py-3 text-sm font-semibold text-white hover:bg-[#0f2238]"
          >
            + Nova tarefa
          </button>

          <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
            <input
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              placeholder="Buscar tarefa, cliente ou responsável..."
              className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none sm:w-[280px]"
            />

            <select
              value={filtroPrioridade}
              onChange={(e) => setFiltroPrioridade(e.target.value)}
              className="rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none"
            >
              <option value="">Todas as prioridades</option>
              <option value="ALTA">Alta</option>
              <option value="MEDIA">Média</option>
              <option value="BAIXA">Baixa</option>
            </select>
          </div>
        </section>

        <section className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {colunas.map((coluna) => {
            const lista = tarefasPorStatus(coluna.status);

            return (
              <div
                key={coluna.status}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => onDrop(e, coluna.status)}
                className={`rounded-2xl border ${coluna.borda} ${coluna.fundo} p-5`}
              >
                <div className="mb-4 flex items-center justify-between">
                  <div>
                    <h3 className="text-xl font-bold text-[#172E49]">
                      {coluna.titulo}
                    </h3>

                    <p className="text-xs text-gray-500">{coluna.subtitulo}</p>
                  </div>

                  <span className="rounded-full bg-white px-3 py-2 text-xs font-bold shadow">
                    {lista.length}
                  </span>
                </div>

                <div className="max-h-[520px] space-y-4 overflow-y-auto pr-2">
                  {lista.map((tarefa) => (
                    <div
                      key={tarefa.id}
                      draggable
                      onDragStart={(e) => onDragStart(e, tarefa.id)}
                      className={`flex min-h-[390px] flex-none cursor-grab flex-col overflow-hidden rounded-2xl border-l-4 ${coluna.faixa} bg-white p-4 shadow-sm transition hover:shadow-md xl:h-[390px] xl:min-h-[390px] xl:max-h-[390px]`}
                    >
                      <div className="mb-3 flex h-[48px] items-start justify-between gap-3 overflow-hidden">
                        <h4 className="line-clamp-2 text-base font-bold text-[#172E49]">
                          {tarefa.titulo}
                        </h4>

                        <span
                          className={`shrink-0 rounded-full border px-3 py-1 text-[11px] font-bold ${prioridadeClass(
                            tarefa.prioridade
                          )}`}
                        >
                          {tarefa.prioridade}
                        </span>
                      </div>

                      <p className="h-[88px] overflow-hidden text-sm leading-relaxed text-gray-500">
                        {tarefa.descricao || ''}
                      </p>

                      <div className="mt-4 h-[84px] overflow-hidden rounded-xl bg-gray-50 p-3">
                        <p className="text-xs text-gray-400">Cliente</p>

                        <p className="line-clamp-2 text-sm font-bold text-[#172E49]">
                          {nomeCliente(tarefa.cliente)}
                        </p>
                      </div>

                      <div className="mt-3 h-[70px] overflow-hidden rounded-xl bg-gray-50 p-3">
                        <p className="text-xs text-gray-400">Responsável</p>

                        <p className="line-clamp-1 text-sm font-semibold text-[#172E49]">
                          {tarefa.responsavel?.nome || 'Não definido'}
                        </p>
                      </div>

                      <label className="mt-4 block text-xs font-semibold text-gray-500 xl:hidden">
                        Alterar andamento
                        <select
                          value={tarefa.status}
                          onChange={(event) => atualizarStatus(tarefa.id, event.target.value as StatusTarefa)}
                          aria-label={`Alterar andamento da tarefa ${tarefa.titulo}`}
                          className="mt-2 w-full rounded-xl border border-gray-200 bg-white px-3 py-3 text-sm font-semibold text-[#172E49] outline-none focus:border-[#172E49]"
                        >
                          <option value="A_FAZER">A fazer</option>
                          <option value="EM_ANDAMENTO">Em andamento</option>
                          <option value="CONCLUIDO">Concluído</option>
                        </select>
                      </label>

                      <div className="mt-4 flex gap-2">
                        <button
                          type="button"
                          onClick={() => abrirEditarTarefa(tarefa)}
                          aria-label="Editar tarefa"
                          title="Editar"
                          className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#172E49]/10 text-[#172E49] transition hover:bg-[#172E49] hover:text-white"
                        >
                          <Edit3 size={16} />
                        </button>

                        <button
                          type="button"
                          onClick={() => excluirTarefa(tarefa.id)}
                          aria-label="Excluir tarefa"
                          title="Excluir"
                          className="flex h-9 w-9 items-center justify-center rounded-xl bg-red-50 text-red-600 transition hover:bg-red-600 hover:text-white"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </section>

        {modalCriarAberto && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-3 sm:p-6">
            <div className="max-h-[95dvh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-4 shadow-2xl sm:p-6">
              <div className="mb-5 flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-bold text-[#172E49]">
                    Nova tarefa
                  </h2>

                  <p className="text-sm text-gray-500">
                    Crie uma tarefa manualmente e defina cliente e responsável.
                  </p>
                </div>

                <button
                  onClick={() => setModalCriarAberto(false)}
                  className="rounded-lg px-3 py-2 text-gray-500 hover:bg-gray-100"
                >
                  ✕
                </button>
              </div>

              <div className="space-y-4">
                <input
                  value={novaTarefa.titulo}
                  onChange={(e) =>
                    setNovaTarefa({
                      ...novaTarefa,
                      titulo: e.target.value,
                    })
                  }
                  placeholder="Título da tarefa"
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#172E49]"
                />

                <textarea
                  value={novaTarefa.descricao}
                  onChange={(e) =>
                    setNovaTarefa({
                      ...novaTarefa,
                      descricao: e.target.value,
                    })
                  }
                  placeholder="Descrição"
                  className="min-h-[100px] w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#172E49]"
                />

                <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                  <select
                    value={novaTarefa.prioridade}
                    onChange={(e) =>
                      setNovaTarefa({
                        ...novaTarefa,
                        prioridade: e.target.value as Prioridade,
                      })
                    }
                    className="rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none"
                  >
                    <option value="BAIXA">Baixa</option>
                    <option value="MEDIA">Média</option>
                    <option value="ALTA">Alta</option>
                  </select>

                  <div className="relative">
                    <input
                      value={buscaCliente}
                      role="combobox"
                      aria-autocomplete="list"
                      aria-expanded={mostrarClientes}
                      aria-controls="clientes-tarefa"
                      autoComplete="off"
                      placeholder="Cliente (3 caracteres)"
                      onFocus={() => setMostrarClientes(true)}
                      onBlur={() => window.setTimeout(() => setMostrarClientes(false), 150)}
                      onChange={(e) => {
                        setBuscaCliente(e.target.value);
                        setNovaTarefa({ ...novaTarefa, clienteId: '' });
                        setMostrarClientes(true);
                      }}
                      className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#172E49]"
                    />

                    {mostrarClientes && buscaCliente.trim().length >= 3 && !novaTarefa.clienteId && (
                      <div
                        id="clientes-tarefa"
                        role="listbox"
                        className="absolute z-20 mt-2 max-h-64 w-full overflow-y-auto rounded-xl border border-gray-200 bg-white p-2 shadow-lg"
                      >
                        {buscandoClientes ? (
                          <p className="px-3 py-3 text-sm text-gray-500">Buscando clientes...</p>
                        ) : clientesEncontrados.length === 0 ? (
                          <p className="px-3 py-3 text-sm text-gray-500">Nenhum cliente encontrado.</p>
                        ) : (
                          clientesEncontrados.map((cliente) => (
                            <button
                              key={cliente.id}
                              type="button"
                              role="option"
                              onMouseDown={(e) => e.preventDefault()}
                              onClick={() => {
                                setNovaTarefa({
                                  ...novaTarefa,
                                  clienteId: String(cliente.id),
                                });
                                setBuscaCliente(nomeCliente(cliente));
                                setClientesEncontrados([]);
                                setMostrarClientes(false);
                              }}
                              className="block w-full rounded-lg px-3 py-3 text-left text-sm font-semibold text-gray-700 hover:bg-[#172E49]/10 hover:text-[#172E49]"
                            >
                              {nomeCliente(cliente)}
                            </button>
                          ))
                        )}
                      </div>
                    )}
                  </div>

                  <select
                    value={novaTarefa.responsavelId}
                    onChange={(e) =>
                      setNovaTarefa({
                        ...novaTarefa,
                        responsavelId: e.target.value,
                      })
                    }
                    className="rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none"
                  >
                    <option value="">Responsável</option>

                    {funcionarios.map((funcionario) => (
                      <option key={funcionario.id} value={funcionario.id}>
                        {funcionario.nome}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="mt-6 flex justify-end gap-3">
                <button
                  onClick={() => setModalCriarAberto(false)}
                  className="rounded-xl border border-gray-300 px-5 py-3 text-sm font-semibold text-gray-600 hover:bg-gray-100"
                >
                  Cancelar
                </button>

                <button
                  onClick={criarTarefa}
                  className="rounded-xl bg-[#172E49] px-5 py-3 text-sm font-semibold text-white hover:bg-[#0f2238]"
                >
                  Salvar tarefa
                </button>
              </div>
            </div>
          </div>
        )}

        {modalEdicaoAberto && tarefaEditando && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-3 sm:p-6">
            <div className="max-h-[95dvh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white p-4 shadow-2xl sm:p-6">
              <div className="mb-5 flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-bold text-[#172E49]">
                    Editar tarefa
                  </h2>

                  <p className="text-sm text-gray-500">
                    Altere prioridade e responsável da tarefa.
                  </p>
                </div>

                <button
                  onClick={() => {
                    setModalEdicaoAberto(false);
                    setTarefaEditando(null);
                  }}
                  className="rounded-lg px-3 py-2 text-gray-500 hover:bg-gray-100"
                >
                  ✕
                </button>
              </div>

              <div className="mb-5 rounded-xl bg-[#F5F7FA] p-4">
                <p className="text-xs font-semibold text-gray-500">Tarefa</p>

                <p className="mt-1 font-bold text-[#172E49]">
                  {tarefaEditando.titulo}
                </p>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="mb-2 block text-sm font-bold text-gray-700">
                    Prioridade
                  </label>

                  <select
                    value={edicaoTarefa.prioridade}
                    onChange={(e) =>
                      setEdicaoTarefa({
                        ...edicaoTarefa,
                        prioridade: e.target.value as Prioridade,
                      })
                    }
                    className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#172E49]"
                  >
                    <option value="BAIXA">Baixa</option>
                    <option value="MEDIA">Média</option>
                    <option value="ALTA">Alta</option>
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-bold text-gray-700">
                    Responsável
                  </label>

                  <select
                    value={edicaoTarefa.responsavelId}
                    onChange={(e) =>
                      setEdicaoTarefa({
                        ...edicaoTarefa,
                        responsavelId: e.target.value,
                      })
                    }
                    className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#172E49]"
                  >
                    <option value="">Sem responsável</option>

                    {funcionarios.map((funcionario) => (
                      <option key={funcionario.id} value={funcionario.id}>
                        {funcionario.nome}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="mt-6 flex justify-end gap-3">
                <button
                  onClick={() => {
                    setModalEdicaoAberto(false);
                    setTarefaEditando(null);
                  }}
                  className="rounded-xl border border-gray-300 px-5 py-3 text-sm font-semibold text-gray-600 hover:bg-gray-100"
                >
                  Cancelar
                </button>

                <button
                  onClick={salvarEdicaoTarefa}
                  className="rounded-xl bg-[#172E49] px-5 py-3 text-sm font-semibold text-white hover:bg-[#0f2238]"
                >
                  Salvar alterações
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

function CardResumo({
  titulo,
  valor,
  descricao,
  fundo,
  borda,
  texto,
}: {
  titulo: string;
  valor: number;
  descricao: string;
  fundo: string;
  borda: string;
  texto: string;
}) {
  return (
    <div className={`rounded-2xl border p-5 shadow-sm ${fundo} ${borda}`}>
      <p className={`text-sm font-medium ${texto}`}>{titulo}</p>

      <h3 className={`mt-2 text-3xl font-bold ${texto}`}>{valor}</h3>

      <p className={`mt-3 text-xs ${texto} opacity-70`}>{descricao}</p>
    </div>
  );
}
