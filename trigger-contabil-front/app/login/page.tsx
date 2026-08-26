"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import {
  Building2,
  Eye,
  EyeOff,
  LockKeyhole,
  LogIn,
  Mail,
  UserRound,
  UsersRound,
} from "lucide-react";

import { toast } from "sonner";

import {
  apiFetch,
  salvarToken,
  salvarUsuario,
} from "../../services/api";

type Perfil = "FUNCIONARIO" | "CLIENTE";

export default function LoginPage() {
  const router = useRouter();

  const [perfil, setPerfil] = useState<Perfil>("FUNCIONARIO");

  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");

  const [mostrarSenha, setMostrarSenha] = useState(false);

  const [carregando, setCarregando] = useState(false);

  async function entrar(
    e: React.FormEvent<HTMLFormElement>
  ) {
    e.preventDefault();

    if (!email || !senha) {
      toast.warning("Informe e-mail e senha para entrar.");
      return;
    }

    const toastId = toast.loading(
      "Entrando no sistema..."
    );

    setCarregando(true);

    try {
      const data = await apiFetch("/auth/login", {
        method: "POST",
        body: JSON.stringify({
          email,
          senha,
          tipoAcesso: perfil,
        }),
      });

      salvarToken(data.token);

      salvarUsuario(data.usuario);

      if (data.usuario?.senhaPrecisaAlterar) {
        toast.warning("Por segurança, defina uma nova senha.", { id: toastId });
        router.push("/alterar-senha");
        return;
      }

      toast.success("Login realizado com sucesso.", {
        id: toastId,
      });

      if (
        data.usuario?.tipoAcesso === "CLIENTE"
      ) {
        router.push(
          "/portal-cliente/dashboard"
        );
      } else {
        router.push("/dashboard");
      }
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Erro ao fazer login.",
        {
          id: toastId,
        }
      );
    } finally {
      setCarregando(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F5F7FA] px-4">
      <section className="grid w-full max-w-[980px] overflow-hidden rounded-3xl border border-gray-100 bg-white shadow-xl xl:grid-cols-[1fr_480px]">
        <div className="hidden bg-[#172E49] p-10 text-white xl:flex xl:flex-col xl:justify-between">
          <div>
            <div className="mb-10">
              <h1 className="text-5xl font-bold leading-none">
                Trigger.
              </h1>

              <p className="mt-2 text-sm font-semibold text-blue-100">
                Contábil
              </p>
            </div>

            <h2 className="text-3xl font-bold leading-tight">
              Gestão contábil moderna para
              escritório e cliente.
            </h2>

            <p className="mt-4 text-sm leading-relaxed text-blue-100">
              Acesse documentos,
              notificações, comunicados,
              tarefas e rotinas financeiras
              em uma plataforma integrada.
            </p>
          </div>

          <div className="grid gap-4">
            <div className="rounded-2xl bg-white/10 p-4">
              <p className="text-sm font-semibold">
                Área interna
              </p>

              <p className="mt-1 text-xs text-blue-100">
                Controle completo para
                funcionários.
              </p>
            </div>

            <div className="rounded-2xl bg-white/10 p-4">
              <p className="text-sm font-semibold">
                Portal do cliente
              </p>

              <p className="mt-1 text-xs text-blue-100">
                Documentos, comunicados e
                envio de arquivos.
              </p>
            </div>
          </div>
        </div>

        <form
          onSubmit={entrar}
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
              <LogIn size={26} />
            </div>

            <h2 className="text-2xl font-bold text-[#172E49]">
              Acesso ao sistema
            </h2>

            <p className="mt-2 text-sm text-gray-500">
              Escolha o tipo de acesso e
              informe suas credenciais.
            </p>
          </div>

          <div className="mb-6 grid grid-cols-2 gap-3">
            <button
              type="button"
              onMouseEnter={() =>
                setPerfil("FUNCIONARIO")
              }
              onClick={() =>
                setPerfil("FUNCIONARIO")
              }
              className={`flex items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm font-semibold transition ${
                perfil === "FUNCIONARIO"
                  ? "border-[#172E49] bg-[#172E49] text-white"
                  : "border-gray-200 bg-white text-[#172E49] hover:bg-[#172E49] hover:text-white"
              }`}
            >
              <UsersRound size={18} />
              Funcionário
            </button>

            <button
              type="button"
              onMouseEnter={() =>
                setPerfil("CLIENTE")
              }
              onClick={() =>
                setPerfil("CLIENTE")
              }
              className={`flex items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm font-semibold transition ${
                perfil === "CLIENTE"
                  ? "border-[#172E49] bg-[#172E49] text-white"
                  : "border-gray-200 bg-white text-[#172E49] hover:bg-[#172E49] hover:text-white"
              }`}
            >
              <UserRound size={18} />
              Cliente
            </button>
          </div>

          <label className="text-sm font-bold text-gray-700">
            E-mail
          </label>

          <div className="relative mt-2">
            <Mail
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
              type="email"
              placeholder="usuario@empresa.com"
              value={email}
              onChange={(e) =>
                setEmail(e.target.value)
              }
              required
              className="h-12 w-full rounded-xl border border-gray-200 bg-[#F5F7FA] pl-11 pr-4 text-sm outline-none transition focus:border-[#172E49]"
            />
          </div>

          <label className="mt-5 block text-sm font-bold text-gray-700">
            Senha
          </label>

          <div className="relative mt-2">
            <LockKeyhole
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
              type={
                mostrarSenha
                  ? "text"
                  : "password"
              }
              placeholder="********"
              value={senha}
              onChange={(e) =>
                setSenha(e.target.value)
              }
              required
              className="h-12 w-full rounded-xl border border-gray-200 bg-[#F5F7FA] pl-11 pr-12 text-sm outline-none transition focus:border-[#172E49]"
            />

            <button
              type="button"
              onClick={() =>
                setMostrarSenha(
                  (valor) => !valor
                )
              }
              className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 transition hover:text-[#172E49]"
            >
              {mostrarSenha ? (
                <EyeOff size={18} />
              ) : (
                <Eye size={18} />
              )}
            </button>
          </div>

          <button
            type="submit"
            disabled={carregando}
            className="mt-7 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#172E49] text-sm font-semibold text-white transition hover:bg-[#1F3F63] disabled:cursor-not-allowed disabled:opacity-70"
          >
            <LogIn size={18} />

            {carregando
              ? "Entrando..."
              : "Entrar"}
          </button>

          <p className="mt-4 text-center text-sm">
            <a href="/esqueci-senha" className="font-bold text-[#172E49] hover:underline">
              Esqueci minha senha
            </a>
          </p>

          <p className="mt-6 text-center text-sm text-gray-600">
            Não tem cadastro?{" "}
            <a
              href="/comece-agora"
              className="font-bold text-[#172E49]"
            >
              Cadastre seu escritório
            </a>
          </p>

          <div className="mt-8 rounded-2xl border border-gray-100 bg-[#F5F7FA] p-4">
            <div className="flex items-start gap-3">
              <Building2
                size={20}
                className="mt-0.5 text-[#172E49]"
              />

              <div>
                <p className="text-sm font-bold text-[#172E49]">
                  Trigger Contábil
                </p>

                <p className="mt-1 text-xs text-gray-500">
                  Sistema web para gestão
                  contábil, documentos,
                  comunicados e portal do
                  cliente.
                </p>
              </div>
            </div>
          </div>
        </form>
      </section>
    </main>
  );
}
