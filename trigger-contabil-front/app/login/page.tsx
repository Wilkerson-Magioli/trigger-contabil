"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { apiFetch } from "../../services/api";

type Perfil = "FUNCIONARIO" | "CLIENTE";

export default function LoginPage() {
  const router = useRouter();

  const [perfil, setPerfil] = useState<Perfil>("FUNCIONARIO");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState("");

  async function entrar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setErro("");

    try {
      const data = await apiFetch("/auth/login", {
        method: "POST",
        body: JSON.stringify({
          email,
          senha,
          tipoAcesso: perfil,
        }),
      });

      localStorage.setItem("token", data.token);

      localStorage.setItem(
        "usuario",
        JSON.stringify(data.usuario)
      );

      if (data.usuario?.tipoAcesso === "CLIENTE" || perfil === "CLIENTE") {
        router.push("/portal-cliente/dashboard");
      } else {
        router.push("/dashboard");
      }
    } catch (error) {
      setErro(
        error instanceof Error
          ? error.message
          : "Erro ao fazer login"
      );
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F5F7FA]">
      <form
        onSubmit={entrar}
        className="w-full max-w-[480px] rounded-xl border border-gray-200 bg-white p-8 shadow-md"
      >
        <div className="mb-8 text-center">
          <h1 className="text-4xl font-bold text-[#172E49]">
            Trigger.
          </h1>

          <p className="text-xs font-semibold text-[#172E49]">
            Contábil
          </p>
        </div>

        <h2 className="text-center text-2xl font-bold">
          Acesso ao sistema
        </h2>

        <p className="mb-5 mt-3 text-center text-sm text-gray-600">
          Escolha o tipo de acesso e informe suas credenciais
        </p>

        <div className="mb-5 grid grid-cols-2 gap-3">
          <button
            type="button"
            onMouseEnter={() => setPerfil("FUNCIONARIO")}
            onClick={() => setPerfil("FUNCIONARIO")}
            className={`rounded-md border py-3 font-semibold transition ${
              perfil === "FUNCIONARIO"
                ? "bg-[#172E49] text-white"
                : "bg-white text-[#172E49] hover:bg-[#172E49] hover:text-white"
            }`}
          >
            Funcionário
          </button>

          <button
            type="button"
            onMouseEnter={() => setPerfil("CLIENTE")}
            onClick={() => setPerfil("CLIENTE")}
            className={`rounded-md border py-3 font-semibold transition ${
              perfil === "CLIENTE"
                ? "bg-[#172E49] text-white"
                : "bg-white text-[#172E49] hover:bg-[#172E49] hover:text-white"
            }`}
          >
            Cliente
          </button>
        </div>

        {erro && (
          <p className="mb-4 text-center text-sm text-red-600">
            {erro}
          </p>
        )}

        <label className="text-sm font-bold">E-mail</label>

        <input
          type="email"
          placeholder="usuario@empresa.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="mb-4 mt-2 w-full rounded-md border border-gray-300 px-4 py-3 text-center outline-none focus:border-[#172E49]"
        />

        <label className="text-sm font-bold">Senha</label>

        <input
          type="password"
          placeholder="********"
          value={senha}
          onChange={(e) => setSenha(e.target.value)}
          className="mb-5 mt-2 w-full rounded-md border border-gray-300 px-4 py-3 text-center outline-none focus:border-[#172E49]"
        />

        <button
          type="submit"
          className="w-full rounded-md bg-[#172E49] py-3 font-semibold text-white transition hover:bg-[#1F3F63]"
        >
          Entrar
        </button>

        <p className="mt-5 text-center text-sm">
          Não tem cadastro?{" "}
          <a
            href="/criar-conta"
            className="font-semibold text-[#172E49]"
          >
            Cadastre-se aqui
          </a>
        </p>
      </form>
    </main>
  );
}