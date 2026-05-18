'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';

type StatusTarefa = 'A_FAZER' | 'EM_ANDAMENTO' | 'CONCLUIDO';
type Prioridade = 'BAIXA' | 'MEDIA' | 'ALTA';

type Cliente = {
  id: number;
  nome?: string;
  razaoSocial?: string;
  nomeFantasia?: string;
};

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

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

export default function TarefasPage() {
  const router = useRouter();

  const [tarefas, setTarefas] = useState<Tarefa[]>([]);
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [funcionarios, setFuncionarios] = useState<Funcionario[]>([]);
  const [modalAberto, setModalAberto] = useState(false);
  const [modalEdicaoAberto, setModalEdicaoAberto] = useState(false);
  const [tarefaEditando, setTarefaEditando] = useState<Tarefa | null>(null);

  const [busca, setBusca] = useState('');
  const [filtroPrioridade, setFiltroPrioridade] = useState('');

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

  function sair() {
    localStorage.removeItem('token');
    localStorage.removeItem('usuario');
    router.push('/login');
  }

  function getToken() {
    return localStorage.getItem('token');
  }

  async function apiRequest(endpoint: string, options: RequestInit = {}) {
    const response = await fetch(`${API_URL}${endpoint}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${getToken()}`,
        ...(options.headers || {}),
      },
    });

    if (!response.ok) {
      const erro = await response.json().catch(() => null);
      throw new Error(erro?.message || erro?.erro || 'Erro na API');
    }

    return response.json();
  }

  async function carregarDados() {
    try {
      const [tarefasData, clientesData, funcionariosData] = await Promise.all([
        apiRequest('/tarefas/kanban'),
        apiRequest('/clientes'),
        apiRequest('/usuarios/funcionarios'),
      ]);

      const tarefasNormalizadas = Array.isArray(tarefasData)
        ? tarefasData
        : [
            ...(tarefasData.aFazer || []),
            ...(tarefasData.emAndamento || []),
            ...(tarefasData.concluido || []),
            ...(tarefasData.concluidas || []),
          ];

      setTarefas(tarefasNormalizadas);
      setClientes(clientesData);
      setFuncionarios(funcionariosData);
    } catch (error) {
      console.error(error);
    }
  }

  useEffect(() => {
    carregarDados();
  }, []);

  function nomeCliente(cliente?: Cliente) {
    return (
      cliente?.nomeFantasia ||
      cliente?.razaoSocial ||
      cliente?.nome ||
      'Não definido'
    );
  }

  function prioridadeClass(prioridade: Prioridade) {
    if (prioridade === 'ALTA') return 'bg-red-100 text-red-700 border-red-200';

    if (prioridade === 'MEDIA') {
      return 'bg-yellow-100 text-yellow-700 border-yellow-200';
    }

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
      await apiRequest('/tarefas', {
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

      setModalAberto(false);

      setNovaTarefa({
        titulo: '',
        descricao: '',
        prioridade: 'MEDIA',
        clienteId: '',
        responsavelId: '',
      });

      await carregarDados();
    } catch (error) {
      console.error(error);
      alert('Erro ao criar tarefa.');
    }
  }

  async function atualizarStatus(id: number, status: StatusTarefa) {
    try {
      await apiRequest(`/tarefas/${id}`, {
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
      alert('Erro ao atualizar tarefa.');
      carregarDados();
    }
  }

  function abrirEditarTarefa(tarefa: Tarefa) {
    setTarefaEditando(tarefa);
    setEdicaoTarefa({
      prioridade: tarefa.prioridade || 'MEDIA',
      responsavelId: tarefa.responsavel?.id ? String(tarefa.responsavel.id) : '',
    });
    setModalEdicaoAberto(true);
  }

  async function salvarEdicaoTarefa() {
    if (!tarefaEditando) return;

    try {
      await apiRequest(`/tarefas/${tarefaEditando.id}`, {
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

  async function excluirTarefa(id: number) {
    const confirmar = window.confirm('Deseja realmente excluir esta tarefa?');

    if (!confirmar) return;

    try {
      await apiRequest(`/tarefas/${id}`, {
        method: 'DELETE',
      });

      setTarefas((tarefasAtuais) =>
        tarefasAtuais.filter((tarefa) => tarefa.id !== id)
      );
    } catch (error) {
      console.error(error);
      alert('Erro ao excluir tarefa.');
      carregarDados();
    }
  }

  function onDragStart(event: React.DragEvent<HTMLDivElement>, id: number) {
    event.dataTransfer.setData('tarefaId', String(id));
  }

  function onDrop(event: React.DragEvent<HTMLDivElement>, status: StatusTarefa) {
    event.preventDefault();

    const id = Number(event.dataTransfer.getData('tarefaId'));

    if (id) {
      atualizarStatus(id, status);
    }
  }

  const total = tarefas.length;
  const aFazer = tarefas.filter((t) => t.status === 'A_FAZER').length;
  const emAndamento = tarefas.filter((t) => t.status === 'EM_ANDAMENTO').length;
  const concluidas = tarefas.filter((t) => t.status === 'CONCLUIDO').length;

  const menu = [
    { nome: 'Dashboard', href: '/dashboard' },
    { nome: 'Clientes', href: '/clientes' },
    { nome: 'Tarefas', href: '/tarefas' },
    { nome: 'Documentos', href: '/documentos' },
    { nome: 'Financeiro', href: '/financeiro' },
    { nome: 'Notificações', href: '/notificacoes' },
    { nome: 'Comunicados', href: '/comunicados' },
    { nome: 'Arquivos', href: '/arquivos' },
  ];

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
      <aside className="fixed left-0 top-0 z-40 h-screen w-[260px] bg-[#172E49] px-8 py-12 text-white">
        <div className="mb-14">
          <h1 className="text-4xl font-bold">
            Trigger<span className="text-yellow-400">.</span>
          </h1>

          <p className="text-xs font-semibold">Contábil</p>
        </div>

        <nav className="space-y-4 text-sm">
          {menu.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`block rounded-md px-3 py-2 transition ${
                item.href === '/tarefas'
                  ? 'bg-white/15 font-semibold'
                  : 'hover:bg-white/10'
              }`}
            >
              {item.nome}
            </Link>
          ))}
        </nav>

        <div className="absolute bottom-10 left-8 right-8 border-t border-white/20 pt-6 text-sm">
          <p className="font-bold">Wilkerson</p>
          <p>Administrador</p>
          <p>Trigger Contábil</p>

          <button
            onClick={sair}
            className="mt-5 block font-bold text-white hover:text-yellow-300"
          >
            Sair
          </button>

          <p className="mt-5 text-xs text-white/70">Trigger Contábil</p>
          <p className="text-xs text-white/70">v1.0.0</p>
        </div>
      </aside>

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
          />

          <CardResumo
            titulo="A fazer"
            valor={aFazer}
            descricao="Demandas ainda não iniciadas"
          />

          <CardResumo
            titulo="Em andamento"
            valor={emAndamento}
            descricao="Tarefas em execução"
          />

          <CardResumo
            titulo="Concluídas"
            valor={concluidas}
            descricao="Tarefas finalizadas"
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
            onClick={() => setModalAberto(true)}
            className="rounded-xl bg-[#172E49] px-6 py-3 text-sm font-semibold text-white hover:bg-[#0f2238]"
          >
            + Nova tarefa
          </button>

          <div className="flex gap-3">
            <input
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              placeholder="Buscar tarefa, cliente ou responsável..."
              className="w-[280px] rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none"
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

        <section className="grid grid-cols-1 gap-6 xl:grid-cols-3">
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
                      className={`flex min-h-[300px] cursor-grab flex-col rounded-2xl border-l-4 ${coluna.faixa} bg-white p-4 shadow-sm transition hover:shadow-md`}
                    >
                      <div className="mb-3 flex items-start justify-between gap-3">
                        <h4 className="text-base font-bold text-[#172E49]">
                          {tarefa.titulo}
                        </h4>

                        <span
                          className={`rounded-full border px-3 py-1 text-[11px] font-bold ${prioridadeClass(
                            tarefa.prioridade
                          )}`}
                        >
                          {tarefa.prioridade}
                        </span>
                      </div>

                      {tarefa.descricao && (
                        <p className="mb-4 line-clamp-3 text-sm leading-relaxed text-gray-500">
                          {tarefa.descricao}
                        </p>
                      )}

                      <div className="mt-auto rounded-xl bg-gray-50 p-3">
                        <p className="text-xs text-gray-400">Cliente</p>

                        <p className="text-sm font-bold text-[#172E49]">
                          {nomeCliente(tarefa.cliente)}
                        </p>
                      </div>

                      <div className="mt-3 rounded-xl bg-gray-50 p-3">
                        <p className="text-xs text-gray-400">Responsável</p>

                        <p className="text-sm font-semibold text-[#172E49]">
                          {tarefa.responsavel?.nome || 'Não definido'}
                        </p>
                      </div>

                      <div className="mt-4 flex gap-2">
                        <button
                          type="button"
                          onClick={() => abrirEditarTarefa(tarefa)}
                          className="flex-1 rounded-xl bg-[#172E49]/10 px-3 py-2 text-xs font-bold text-[#172E49] transition hover:bg-[#172E49] hover:text-white"
                        >
                          Editar
                        </button>

                        <button
                          type="button"
                          onClick={() => excluirTarefa(tarefa.id)}
                          className="flex-1 rounded-xl bg-red-50 px-3 py-2 text-xs font-bold text-red-600 transition hover:bg-red-600 hover:text-white"
                        >
                          Excluir
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </section>

        {modalAberto && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-6">
            <div className="w-full max-w-2xl rounded-2xl bg-white p-6 shadow-2xl">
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
                  onClick={() => setModalAberto(false)}
                  className="rounded-lg px-3 py-2 text-gray-500 hover:bg-gray-100"
                >
                  ✕
                </button>
              </div>

              <div className="space-y-4">
                <input
                  value={novaTarefa.titulo}
                  onChange={(e) =>
                    setNovaTarefa({ ...novaTarefa, titulo: e.target.value })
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

                  <select
                    value={novaTarefa.clienteId}
                    onChange={(e) =>
                      setNovaTarefa({
                        ...novaTarefa,
                        clienteId: e.target.value,
                      })
                    }
                    className="rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none"
                  >
                    <option value="">Cliente</option>

                    {clientes.map((cliente) => (
                      <option key={cliente.id} value={cliente.id}>
                        {nomeCliente(cliente)}
                      </option>
                    ))}
                  </select>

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
                  onClick={() => setModalAberto(false)}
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
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-6">
            <div className="w-full max-w-xl rounded-2xl bg-white p-6 shadow-2xl">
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
}: {
  titulo: string;
  valor: number;
  descricao: string;
}) {
  return (
    <div className="rounded-2xl bg-white p-5 shadow-sm">
      <p className="text-sm text-gray-500">{titulo}</p>

      <h3 className="mt-2 text-3xl font-bold text-[#172E49]">{valor}</h3>

      <p className="mt-3 text-xs text-gray-400">{descricao}</p>
    </div>
  );
}