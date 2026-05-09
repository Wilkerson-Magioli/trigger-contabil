"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { apiFetch } from "../../services/api";

type Perfil = "CLIENTE" | "FUNCIONARIO";

export default function CriarContaPage() {
  const router = useRouter();

  const [perfil, setPerfil] = useState<Perfil>("CLIENTE");
  const [nome, setNome] = useState("");
  const [dataNascimento, setDataNascimento] = useState("");
  const [cfc, setCfc] = useState("");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [confirmarSenha, setConfirmarSenha] = useState("");
  const [erro, setErro] = useState("");

  async function criarConta(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErro("");

    if (senha !== confirmarSenha) {
      setErro("As senhas não conferem.");
      return;
    }

    try {
      await apiFetch("/auth/criar-conta", {
        method: "POST",
        body: JSON.stringify({
          nome,
          dataNascimento,
          cfc,
          email,
          senha,
          perfil,
        }),
      });

      router.push("/login");
    } catch (error) {
      setErro(
        error instanceof Error
          ? error.message
          : "Erro ao criar conta"
      );
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F5F7FA]">
      <form
        onSubmit={criarConta}
        className="w-full max-w-[480px] rounded-xl border border-gray-200 bg-white p-8 shadow-md"
      >
        <h1 className="text-center text-2xl font-bold">
          Criar conta
        </h1>

        <p className="mb-5 mt-3 text-center text-sm text-gray-600">
          Preencha seus dados para acessar o sistema
        </p>

        <div className="mb-5 grid grid-cols-2 gap-3">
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
        </div>

        {erro && (
          <p className="mb-4 text-center text-sm text-red-600">
            {erro}
          </p>
        )}

        <label className="text-sm font-bold">Nome completo</label>
        <input
          className="mb-4 mt-2 w-full rounded-md border border-gray-300 px-4 py-3 outline-none focus:border-[#172E49]"
          value={nome}
          onChange={(e) => setNome(e.target.value)}
        />

        <label className="text-sm font-bold">Data de nascimento</label>
        <input
          className="mb-4 mt-2 w-full rounded-md border border-gray-300 px-4 py-3 text-center outline-none focus:border-[#172E49]"
          placeholder="DD/MM/AA"
          value={dataNascimento}
          onChange={(e) => setDataNascimento(e.target.value)}
        />

        <label className="text-sm font-bold">
          CFC / Registro do contador
        </label>
        <input
          className="mb-4 mt-2 w-full rounded-md border border-gray-300 px-4 py-3 outline-none focus:border-[#172E49]"
          value={cfc}
          onChange={(e) => setCfc(e.target.value)}
        />

        <label className="text-sm font-bold">E-mail</label>
        <input
          type="email"
          className="mb-4 mt-2 w-full rounded-md border border-gray-300 px-4 py-3 text-center outline-none focus:border-[#172E49]"
          placeholder="usuario@empresa.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <label className="text-sm font-bold">Senha</label>
        <input
          type="password"
          className="mb-4 mt-2 w-full rounded-md border border-gray-300 px-4 py-3 text-center outline-none focus:border-[#172E49]"
          placeholder="******"
          value={senha}
          onChange={(e) => setSenha(e.target.value)}
        />

        <label className="text-sm font-bold">Confirmar senha</label>
        <input
          type="password"
          className="mb-5 mt-2 w-full rounded-md border border-gray-300 px-4 py-3 text-center outline-none focus:border-[#172E49]"
          placeholder="******"
          value={confirmarSenha}
          onChange={(e) => setConfirmarSenha(e.target.value)}
        />

        <button
          type="submit"
          className="w-full rounded-md bg-[#172E49] py-3 font-semibold text-white hover:bg-[#1F3F63]"
        >
          Criar conta
        </button>

        <p className="mt-5 text-center text-sm">
          Já possui conta?{" "}
          <a href="/login" className="font-semibold text-[#172E49]">
            Entrar
          </a>
        </p>
      </form>
    </main>
  );
}