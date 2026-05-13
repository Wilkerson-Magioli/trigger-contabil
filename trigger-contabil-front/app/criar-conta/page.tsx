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
  const [cnpj, setCnpj] = useState("");
  const [telefone, setTelefone] = useState("");
  const [regimeTributario, setRegimeTributario] = useState("");
  const [estado, setEstado] = useState("");
  const [nicho, setNicho] = useState("");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [confirmarSenha, setConfirmarSenha] = useState("");

  const [erro, setErro] = useState("");
  const [carregando, setCarregando] = useState(false);

  async function criarConta(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setErro("");

    if (senha !== confirmarSenha) {
      setErro("As senhas não conferem.");
      return;
    }

    if (senha.length < 6) {
      setErro("A senha deve ter no mínimo 6 caracteres.");
      return;
    }

    if (perfil === "CLIENTE" && !cnpj.trim()) {
      setErro("Informe o CNPJ da empresa.");
      return;
    }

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
          tipoAcesso: perfil
        })
      });

      router.push("/login");
    } catch (error) {
      setErro(
        error instanceof Error
          ? error.message
          : "Erro ao criar conta"
      );
    } finally {
      setCarregando(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F5F7FA] px-4 py-10">
      <form
        onSubmit={criarConta}
        className="w-full max-w-[540px] rounded-xl border border-gray-200 bg-white p-8 shadow-md"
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
          Criar conta
        </h2>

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
          <div className="mb-4 rounded-md bg-red-50 px-4 py-3 text-sm text-red-600">
            {erro}
          </div>
        )}

        <label className="text-sm font-bold">
          {perfil === "CLIENTE" ? "Nome da empresa" : "Nome completo"}
        </label>

        <input
          required
          className="mb-4 mt-2 w-full rounded-md border border-gray-300 px-4 py-3 outline-none focus:border-[#172E49]"
          value={nome}
          onChange={(e) => setNome(e.target.value)}
        />

        {perfil === "CLIENTE" && (
          <>
            <label className="text-sm font-bold">
              CNPJ
            </label>

            <input
              required
              className="mb-4 mt-2 w-full rounded-md border border-gray-300 px-4 py-3 outline-none focus:border-[#172E49]"
              placeholder="00.000.000/0000-00"
              value={cnpj}
              onChange={(e) => setCnpj(e.target.value)}
            />

            <label className="text-sm font-bold">
              Telefone
            </label>

            <input
              className="mb-4 mt-2 w-full rounded-md border border-gray-300 px-4 py-3 outline-none focus:border-[#172E49]"
              placeholder="(00) 00000-0000"
              value={telefone}
              onChange={(e) => setTelefone(e.target.value)}
            />

            <label className="text-sm font-bold">
              Regime tributário
            </label>

            <select
              value={regimeTributario}
              onChange={(e) => setRegimeTributario(e.target.value)}
              className="mb-4 mt-2 w-full rounded-md border border-gray-300 px-4 py-3 outline-none focus:border-[#172E49]"
            >
              <option value="">Selecione</option>
              <option value="Simples Nacional">Simples Nacional</option>
              <option value="Lucro Presumido">Lucro Presumido</option>
              <option value="Lucro Real">Lucro Real</option>
            </select>

            <label className="text-sm font-bold">
              Estado
            </label>

            <input
              className="mb-4 mt-2 w-full rounded-md border border-gray-300 px-4 py-3 outline-none focus:border-[#172E49]"
              placeholder="RS"
              value={estado}
              onChange={(e) => setEstado(e.target.value)}
            />

            <label className="text-sm font-bold">
              Nicho / Segmento
            </label>

            <input
              className="mb-4 mt-2 w-full rounded-md border border-gray-300 px-4 py-3 outline-none focus:border-[#172E49]"
              placeholder="Ex: Comércio, Serviços, Indústria"
              value={nicho}
              onChange={(e) => setNicho(e.target.value)}
            />
          </>
        )}

        {perfil === "FUNCIONARIO" && (
          <>
            <label className="text-sm font-bold">
              Data de nascimento
            </label>

            <input
              type="date"
              className="mb-4 mt-2 w-full rounded-md border border-gray-300 px-4 py-3 outline-none focus:border-[#172E49]"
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
          </>
        )}

        <label className="text-sm font-bold">
          E-mail
        </label>

        <input
          required
          type="email"
          className="mb-4 mt-2 w-full rounded-md border border-gray-300 px-4 py-3 outline-none focus:border-[#172E49]"
          placeholder="usuario@empresa.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <label className="text-sm font-bold">
          Senha
        </label>

        <input
          required
          type="password"
          className="mb-4 mt-2 w-full rounded-md border border-gray-300 px-4 py-3 outline-none focus:border-[#172E49]"
          placeholder="******"
          value={senha}
          onChange={(e) => setSenha(e.target.value)}
        />

        <label className="text-sm font-bold">
          Confirmar senha
        </label>

        <input
          required
          type="password"
          className="mb-5 mt-2 w-full rounded-md border border-gray-300 px-4 py-3 outline-none focus:border-[#172E49]"
          placeholder="******"
          value={confirmarSenha}
          onChange={(e) => setConfirmarSenha(e.target.value)}
        />

        <button
          type="submit"
          disabled={carregando}
          className="w-full rounded-md bg-[#172E49] py-3 font-semibold text-white transition hover:bg-[#1F3F63] disabled:cursor-not-allowed disabled:opacity-70"
        >
          {carregando ? "Criando conta..." : "Criar conta"}
        </button>

        <p className="mt-5 text-center text-sm">
          Já possui conta?{" "}
          <a
            href="/login"
            className="font-semibold text-[#172E49]"
          >
            Entrar
          </a>
        </p>
      </form>
    </main>
  );
}