"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import {
  Building2,
  CalendarDays,
  Eye,
  EyeOff,
  IdCard,
  LockKeyhole,
  Mail,
  Phone,
  ShieldCheck,
  UserRound,
  UsersRound,
} from "lucide-react";

import { toast } from "sonner";

import { apiFetch } from "../../services/api";

type Perfil = "CLIENTE" | "FUNCIONARIO";

export default function CriarContaPage() {
  const router = useRouter();

  const [perfil, setPerfil] = useState<Perfil>("CLIENTE");

  const [nome, setNome] = useState("");
  const [dataNascimento, setDataNascimento] = useState("");
  const [cfc, setCfc] = useState("");
  const [cnpj, setCnpj] = useState("");
  const [telefone, setTelefone] = useState("");
  const [regimeTributario, setRegimeTributario] = useState("");
  const [estado, setEstado] = useState("");
  const [nicho, setNicho] = useState("");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [confirmarSenha, setConfirmarSenha] = useState("");

  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [mostrarConfirmarSenha, setMostrarConfirmarSenha] =
    useState(false);

  const [carregando, setCarregando] = useState(false);

  async function criarConta(
    e: React.FormEvent<HTMLFormElement>
  ) {
    e.preventDefault();

    if (senha !== confirmarSenha) {
      toast.error("As senhas não conferem.");
      return;
    }

    if (senha.length < 6) {
      toast.warning(
        "A senha deve possuir no mínimo 6 caracteres."
      );
      return;
    }

    if (perfil === "CLIENTE" && !cnpj.trim()) {
      toast.warning("Informe o CNPJ da empresa.");
      return;
    }

    const toastId = toast.loading("Criando conta...");

    try {
      setCarregando(true);

      await apiFetch("/auth/criar-conta", {
        method: "POST",
        body: JSON.stringify({
          nome,
          dataNascimento,
          cfc,
          cnpj,
          telefone,
          regimeTributario,
          estado,
          nicho,
          email,
          senha,
          confirmarSenha,
          tipoAcesso: perfil,
        }),
      });

      toast.success("Conta criada com sucesso.", {
        id: toastId,
      });

      router.push("/login");
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Erro ao criar conta.",
        {
          id: toastId,
        }
      );
    } finally {
      setCarregando(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F5F7FA] px-4 py-10">
      <section className="grid w-full max-w-[1180px] overflow-hidden rounded-3xl border border-gray-100 bg-white shadow-xl xl:grid-cols-[420px_1fr]">
        <div className="hidden bg-[#172E49] p-10 text-white xl:flex xl:flex-col xl:justify-between">
          <div>
            <h1 className="text-5xl font-bold leading-none">
              Trigger.
            </h1>

            <p className="mt-2 text-sm font-semibold text-blue-100">
              Contábil
            </p>

            <h2 className="mt-12 text-3xl font-bold leading-tight">
              Sistema contábil moderno para escritório e clientes.
            </h2>

            <p className="mt-5 text-sm leading-relaxed text-blue-100">
              Cadastre-se para acessar documentos, notificações,
              comunicados, financeiro e rotinas contábeis.
            </p>
          </div>

          <div className="space-y-4">
            <div className="rounded-2xl bg-white/10 p-4">
              <p className="text-sm font-semibold">
                Área interna
              </p>

              <p className="mt-1 text-xs text-blue-100">
                Gestão completa do escritório.
              </p>
            </div>

            <div className="rounded-2xl bg-white/10 p-4">
              <p className="text-sm font-semibold">
                Portal do cliente
              </p>

              <p className="mt-1 text-xs text-blue-100">
                Uploads, documentos e comunicados.
              </p>
            </div>
          </div>
        </div>

        <form
          onSubmit={criarConta}
          className="p-8 xl:p-10"
        >
          <div className="mb-8 text-center xl:hidden">
            <h1 className="text-4xl font-bold text-[#172E49]">
              Trigger.
            </h1>

            <p className="text-xs font-semibold text-[#172E49]">
              Contábil
            </p>
          </div>

          <div className="mb-8 text-center">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#172E49]/10 text-[#172E49]">
              <ShieldCheck size={26} />
            </div>

            <h2 className="text-3xl font-bold text-[#172E49]">
              Criar conta
            </h2>

            <p className="mt-2 text-sm text-gray-500">
              Preencha os dados para acessar o sistema.
            </p>
          </div>

          <div className="mb-8 grid grid-cols-2 gap-3">
            <button
              type="button"
              onMouseEnter={() => setPerfil("CLIENTE")}
              onClick={() => setPerfil("CLIENTE")}
              className={`flex items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm font-semibold transition ${
                perfil === "CLIENTE"
                  ? "border-[#172E49] bg-[#172E49] text-white"
                  : "border-gray-200 bg-white text-[#172E49] hover:bg-[#172E49] hover:text-white"
              }`}
            >
              <UserRound size={18} />
              Cliente
            </button>

            <button
              type="button"
              onMouseEnter={() => setPerfil("FUNCIONARIO")}
              onClick={() => setPerfil("FUNCIONARIO")}
              className={`flex items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm font-semibold transition ${
                perfil === "FUNCIONARIO"
                  ? "border-[#172E49] bg-[#172E49] text-white"
                  : "border-gray-200 bg-white text-[#172E49] hover:bg-[#172E49] hover:text-white"
              }`}
            >
              <UsersRound size={18} />
              Funcionário
            </button>
          </div>

          <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
            <div className="xl:col-span-2">
              <label className="text-sm font-bold text-gray-700">
                {perfil === "CLIENTE"
                  ? "Nome da empresa"
                  : "Nome completo"}
              </label>

              <div className="relative mt-2">
                <Building2
                  size={18}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                />

                <input
                  required
                  value={nome}
                  onChange={(e) => setNome(e.target.value)}
                  className="h-12 w-full rounded-xl border border-gray-200 bg-[#F5F7FA] pl-11 pr-4 text-sm outline-none transition focus:border-[#172E49]"
                />
              </div>
            </div>

            {perfil === "CLIENTE" && (
              <>
                <div>
                  <label className="text-sm font-bold text-gray-700">
                    CNPJ
                  </label>

                  <input
                    required
                    value={cnpj}
                    onChange={(e) => setCnpj(e.target.value)}
                    placeholder="00.000.000/0000-00"
                    className="mt-2 h-12 w-full rounded-xl border border-gray-200 bg-[#F5F7FA] px-4 text-sm outline-none transition focus:border-[#172E49]"
                  />
                </div>

                <div>
                  <label className="text-sm font-bold text-gray-700">
                    Telefone
                  </label>

                  <div className="relative mt-2">
                    <Phone
                      size={18}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                    />

                    <input
                      value={telefone}
                      onChange={(e) => setTelefone(e.target.value)}
                      placeholder="(00) 00000-0000"
                      className="h-12 w-full rounded-xl border border-gray-200 bg-[#F5F7FA] pl-11 pr-4 text-sm outline-none transition focus:border-[#172E49]"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-sm font-bold text-gray-700">
                    Regime tributário
                  </label>

                  <select
                    value={regimeTributario}
                    onChange={(e) =>
                      setRegimeTributario(e.target.value)
                    }
                    className="mt-2 h-12 w-full rounded-xl border border-gray-200 bg-[#F5F7FA] px-4 text-sm outline-none transition focus:border-[#172E49]"
                  >
                    <option value="">Selecione</option>

                    <option value="Simples Nacional">
                      Simples Nacional
                    </option>

                    <option value="Lucro Presumido">
                      Lucro Presumido
                    </option>

                    <option value="Lucro Real">
                      Lucro Real
                    </option>
                  </select>
                </div>

                <div>
                  <label className="text-sm font-bold text-gray-700">
                    Estado
                  </label>

                  <input
                    value={estado}
                    onChange={(e) => setEstado(e.target.value)}
                    placeholder="RS"
                    className="mt-2 h-12 w-full rounded-xl border border-gray-200 bg-[#F5F7FA] px-4 text-sm outline-none transition focus:border-[#172E49]"
                  />
                </div>

                <div className="xl:col-span-2">
                  <label className="text-sm font-bold text-gray-700">
                    Nicho / Segmento
                  </label>

                  <input
                    value={nicho}
                    onChange={(e) => setNicho(e.target.value)}
                    placeholder="Ex: Comércio, Serviços, Tecnologia..."
                    className="mt-2 h-12 w-full rounded-xl border border-gray-200 bg-[#F5F7FA] px-4 text-sm outline-none transition focus:border-[#172E49]"
                  />
                </div>
              </>
            )}

            {perfil === "FUNCIONARIO" && (
              <>
                <div>
                  <label className="text-sm font-bold text-gray-700">
                    Data de nascimento
                  </label>

                  <div className="relative mt-2">
                    <CalendarDays
                      size={18}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                    />

                    <input
                      type="date"
                      value={dataNascimento}
                      onChange={(e) =>
                        setDataNascimento(e.target.value)
                      }
                      className="h-12 w-full rounded-xl border border-gray-200 bg-[#F5F7FA] pl-11 pr-4 text-sm outline-none transition focus:border-[#172E49]"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-sm font-bold text-gray-700">
                    CFC / Registro
                  </label>

                  <div className="relative mt-2">
                    <IdCard
                      size={18}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                    />

                    <input
                      value={cfc}
                      onChange={(e) => setCfc(e.target.value)}
                      className="h-12 w-full rounded-xl border border-gray-200 bg-[#F5F7FA] pl-11 pr-4 text-sm outline-none transition focus:border-[#172E49]"
                    />
                  </div>
                </div>
              </>
            )}

            <div className="xl:col-span-2">
              <label className="text-sm font-bold text-gray-700">
                E-mail
              </label>

              <div className="relative mt-2">
                <Mail
                  size={18}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                />

                <input
                  required
                  type="email"
                  placeholder="usuario@empresa.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="h-12 w-full rounded-xl border border-gray-200 bg-[#F5F7FA] pl-11 pr-4 text-sm outline-none transition focus:border-[#172E49]"
                />
              </div>
            </div>

            <div>
              <label className="text-sm font-bold text-gray-700">
                Senha
              </label>

              <div className="relative mt-2">
                <LockKeyhole
                  size={18}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                />

                <input
                  required
                  type={mostrarSenha ? "text" : "password"}
                  placeholder="******"
                  value={senha}
                  onChange={(e) => setSenha(e.target.value)}
                  className="h-12 w-full rounded-xl border border-gray-200 bg-[#F5F7FA] pl-11 pr-12 text-sm outline-none transition focus:border-[#172E49]"
                />

                <button
                  type="button"
                  onClick={() =>
                    setMostrarSenha((valor) => !valor)
                  }
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-[#172E49]"
                >
                  {mostrarSenha ? (
                    <EyeOff size={18} />
                  ) : (
                    <Eye size={18} />
                  )}
                </button>
              </div>
            </div>

            <div>
              <label className="text-sm font-bold text-gray-700">
                Confirmar senha
              </label>

              <div className="relative mt-2">
                <LockKeyhole
                  size={18}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                />

                <input
                  required
                  type={
                    mostrarConfirmarSenha ? "text" : "password"
                  }
                  placeholder="******"
                  value={confirmarSenha}
                  onChange={(e) =>
                    setConfirmarSenha(e.target.value)
                  }
                  className="h-12 w-full rounded-xl border border-gray-200 bg-[#F5F7FA] pl-11 pr-12 text-sm outline-none transition focus:border-[#172E49]"
                />

                <button
                  type="button"
                  onClick={() =>
                    setMostrarConfirmarSenha(
                      (valor) => !valor
                    )
                  }
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-[#172E49]"
                >
                  {mostrarConfirmarSenha ? (
                    <EyeOff size={18} />
                  ) : (
                    <Eye size={18} />
                  )}
                </button>
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={carregando}
            className="mt-8 flex h-12 w-full items-center justify-center rounded-xl bg-[#172E49] text-sm font-semibold text-white transition hover:bg-[#1F3F63] disabled:cursor-not-allowed disabled:opacity-70"
          >
            {carregando
              ? "Criando conta..."
              : "Criar conta"}
          </button>

          <p className="mt-6 text-center text-sm text-gray-600">
            Já possui conta?{" "}
            <a
              href="/login"
              className="font-bold text-[#172E49]"
            >
              Entrar
            </a>
          </p>
        </form>
      </section>
    </main>
  );
}