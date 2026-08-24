"use client";

import { useEffect, useState } from "react";
import { Building2, Plus, ShieldCheck, UsersRound } from "lucide-react";
import { toast } from "sonner";

import { AuthLoading } from "../../components/AuthLoading";
import { Header } from "../../components/Header";
import { Sidebar } from "../../components/Sidebar";
import { useAuth } from "../../hooks/useAuth";
import { apiFetch, NivelAcesso } from "../../services/api";
import { nomeNivel } from "../../services/permissions";

type Funcionario = {
  id: number;
  nome: string;
  email: string;
  nivelAcesso: NivelAcesso | null;
};

const niveis: NivelAcesso[] = ["ADMINISTRADOR", "CONTADOR", "ASSISTENTE"];

export default function UsuariosPage() {
  const { usuario, carregandoAuth } = useAuth({
    perfilPermitido: "FUNCIONARIO",
    permissao: "USUARIOS",
  });
  const [funcionarios, setFuncionarios] = useState<Funcionario[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [alterandoId, setAlterandoId] = useState<number | null>(null);
  const [novo, setNovo] = useState({ nome: "", email: "", senha: "", nivelAcesso: "ASSISTENTE" as NivelAcesso });
  const [cadastrando, setCadastrando] = useState(false);
  const [provisionando, setProvisionando] = useState(false);
  const [novaOrganizacao, setNovaOrganizacao] = useState({
    nome: "",
    slug: "",
    administradorNome: "",
    administradorEmail: "",
    administradorSenha: "",
  });

  async function carregarFuncionarios() {
    const dados = await apiFetch("/usuarios/funcionarios");
    setFuncionarios(Array.isArray(dados) ? dados : []);
  }

  useEffect(() => {
    if (carregandoAuth) return;

    carregarFuncionarios()
      .catch(() => toast.error("Erro ao carregar funcionários."))
      .finally(() => setCarregando(false));
  }, [carregandoAuth]);

  async function cadastrarFuncionario(evento: React.FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    try {
      setCadastrando(true);
      await apiFetch("/usuarios/funcionarios", {
        method: "POST",
        body: JSON.stringify(novo),
      });
      setNovo({ nome: "", email: "", senha: "", nivelAcesso: "ASSISTENTE" });
      await carregarFuncionarios();
      toast.success("Funcionário cadastrado com segurança.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Erro ao cadastrar funcionário.");
    } finally {
      setCadastrando(false);
    }
  }

  async function alterarNivel(funcionario: Funcionario, nivelAcesso: NivelAcesso) {
    const nivelAnterior = funcionario.nivelAcesso;
    setAlterandoId(funcionario.id);
    setFuncionarios((lista) =>
      lista.map((item) => item.id === funcionario.id ? { ...item, nivelAcesso } : item)
    );

    try {
      await apiFetch(`/usuarios/funcionarios/${funcionario.id}/nivel-acesso`, {
        method: "PATCH",
        body: JSON.stringify({ nivelAcesso }),
      });
      toast.success(`Nível de ${funcionario.nome} atualizado.`);
    } catch (error) {
      setFuncionarios((lista) =>
        lista.map((item) => item.id === funcionario.id
          ? { ...item, nivelAcesso: nivelAnterior }
          : item)
      );
      toast.error(error instanceof Error ? error.message : "Erro ao atualizar nível.");
    } finally {
      setAlterandoId(null);
    }
  }

  async function cadastrarOrganizacao(evento: React.FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    try {
      setProvisionando(true);
      await apiFetch("/organizacoes", {
        method: "POST",
        body: JSON.stringify(novaOrganizacao),
      });
      setNovaOrganizacao({ nome: "", slug: "", administradorNome: "", administradorEmail: "", administradorSenha: "" });
      toast.success("Organização criada. Use o novo administrador para testar o isolamento.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Erro ao criar organização.");
    } finally {
      setProvisionando(false);
    }
  }

  if (carregandoAuth) return <AuthLoading />;

  return (
    <div className="min-h-screen bg-[#F5F7FA]">
      <Sidebar />
      <main className="ml-[260px] min-h-screen p-8 xl:p-12">
        <Header
          title="Usuários e acessos"
          subtitle="Defina o nível de acesso dos funcionários do escritório"
        />

        <section className="mb-8 grid gap-4 md:grid-cols-3">
          {niveis.map((nivel) => (
            <article key={nivel} className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
              <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-[#172E49]/10 text-[#172E49]">
                <ShieldCheck size={22} />
              </div>
              <h2 className="font-bold text-[#172E49]">{nomeNivel(nivel)}</h2>
              <p className="mt-2 text-sm leading-relaxed text-gray-500">
                {nivel === "ADMINISTRADOR" && "Acesso completo, incluindo gestão de usuários."}
                {nivel === "CONTADOR" && "Acesso operacional completo, sem gestão de usuários."}
                {nivel === "ASSISTENTE" && "Sem acesso ao Financeiro, Comunicados e gestão de usuários."}
              </p>
            </article>
          ))}
        </section>

        <form onSubmit={cadastrarFuncionario} className="mb-8 rounded-3xl border border-gray-100 bg-white p-6 shadow-sm">
          <div className="mb-5 flex items-center gap-3">
            <Plus className="text-[#172E49]" />
            <div>
              <h2 className="text-xl font-bold text-[#172E49]">Novo funcionário</h2>
              <p className="text-sm text-gray-500">Somente administradores podem criar contas internas.</p>
            </div>
          </div>
          <div className="grid gap-4 xl:grid-cols-4">
            <input required value={novo.nome} onChange={(e) => setNovo({ ...novo, nome: e.target.value })} placeholder="Nome completo" className="rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-[#172E49]" />
            <input required type="email" value={novo.email} onChange={(e) => setNovo({ ...novo, email: e.target.value })} placeholder="E-mail" className="rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-[#172E49]" />
            <input required type="password" autoComplete="new-password" value={novo.senha} onChange={(e) => setNovo({ ...novo, senha: e.target.value })} placeholder="Senha forte" title="Mínimo de 8 caracteres, com maiúscula, minúscula, número e caractere especial" className="rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-[#172E49]" />
            <select value={novo.nivelAcesso} onChange={(e) => setNovo({ ...novo, nivelAcesso: e.target.value as NivelAcesso })} className="rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-[#172E49]">
              {niveis.map((nivel) => <option key={nivel} value={nivel}>{nomeNivel(nivel)}</option>)}
            </select>
          </div>
          <p className="mt-3 text-xs text-gray-500">A senha deve ter 8 ou mais caracteres, com maiúscula, minúscula, número e caractere especial.</p>
          <button disabled={cadastrando} className="mt-4 rounded-xl bg-[#172E49] px-5 py-3 font-semibold text-white disabled:opacity-60">
            {cadastrando ? "Cadastrando..." : "Cadastrar funcionário"}
          </button>
        </form>

        <form onSubmit={cadastrarOrganizacao} className="mb-8 rounded-3xl border border-blue-100 bg-blue-50/40 p-6 shadow-sm">
          <div className="mb-5 flex items-center gap-3">
            <Building2 className="text-[#172E49]" />
            <div>
              <h2 className="text-xl font-bold text-[#172E49]">Organização para teste Multi-Tenant</h2>
              <p className="text-sm text-gray-500">Cria outro escritório e seu administrador inicial, sem compartilhar os dados atuais.</p>
            </div>
          </div>
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
            <input required value={novaOrganizacao.nome} onChange={(e) => setNovaOrganizacao({ ...novaOrganizacao, nome: e.target.value })} placeholder="Nome do escritório" className="rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-[#172E49]" />
            <input required value={novaOrganizacao.slug} onChange={(e) => setNovaOrganizacao({ ...novaOrganizacao, slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-") })} placeholder="escritorio-b" className="rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-[#172E49]" />
            <input required value={novaOrganizacao.administradorNome} onChange={(e) => setNovaOrganizacao({ ...novaOrganizacao, administradorNome: e.target.value })} placeholder="Nome do administrador" className="rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-[#172E49]" />
            <input required type="email" value={novaOrganizacao.administradorEmail} onChange={(e) => setNovaOrganizacao({ ...novaOrganizacao, administradorEmail: e.target.value })} placeholder="E-mail do administrador" className="rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-[#172E49]" />
            <input required type="password" autoComplete="new-password" value={novaOrganizacao.administradorSenha} onChange={(e) => setNovaOrganizacao({ ...novaOrganizacao, administradorSenha: e.target.value })} placeholder="Senha forte" className="rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-[#172E49]" />
          </div>
          <p className="mt-3 text-xs text-gray-500">Função administrativa de provisionamento para validar a Etapa 7. Cadastro comercial e planos serão tratados na Etapa 10.</p>
          <button disabled={provisionando} className="mt-4 rounded-xl bg-[#172E49] px-5 py-3 font-semibold text-white disabled:opacity-60">
            {provisionando ? "Criando organização..." : "Criar organização de teste"}
          </button>
        </form>

        <section className="rounded-3xl border border-gray-100 bg-white p-6 shadow-sm">
          <div className="mb-6 flex items-center gap-3 border-b border-gray-100 pb-5">
            <UsersRound className="text-[#172E49]" />
            <div>
              <h2 className="text-xl font-bold text-[#172E49]">Funcionários</h2>
              <p className="text-sm text-gray-500">A alteração passa a valer no próximo login do funcionário.</p>
            </div>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-gray-100">
            <table className="min-w-full text-left text-sm">
              <thead className="bg-[#F5F7FA] text-gray-600">
                <tr>
                  <th className="px-5 py-4">Nome</th>
                  <th className="px-5 py-4">E-mail</th>
                  <th className="px-5 py-4">Nível de acesso</th>
                </tr>
              </thead>
              <tbody>
                {carregando ? (
                  <tr><td colSpan={3} className="px-5 py-10 text-center text-gray-500">Carregando funcionários...</td></tr>
                ) : funcionarios.map((funcionario) => {
                  const propriaConta = funcionario.id === usuario?.id;
                  return (
                    <tr key={funcionario.id} className="border-t border-gray-100">
                      <td className="px-5 py-4 font-semibold text-[#172E49]">
                        {funcionario.nome}
                        {propriaConta && <span className="ml-2 rounded-full bg-blue-50 px-2 py-1 text-xs text-blue-700">Sua conta</span>}
                      </td>
                      <td className="px-5 py-4 text-gray-600">{funcionario.email}</td>
                      <td className="px-5 py-4">
                        <select
                          value={funcionario.nivelAcesso || "ADMINISTRADOR"}
                          disabled={propriaConta || alterandoId === funcionario.id}
                          onChange={(event) => alterarNivel(funcionario, event.target.value as NivelAcesso)}
                          className="min-w-52 rounded-xl border border-gray-200 bg-white px-4 py-3 outline-none disabled:cursor-not-allowed disabled:bg-gray-100"
                          aria-label={`Nível de acesso de ${funcionario.nome}`}
                        >
                          {niveis.map((nivel) => <option key={nivel} value={nivel}>{nomeNivel(nivel)}</option>)}
                        </select>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  );
}
