"use client";

import { useState } from "react";
import { KeyRound, Mail } from "lucide-react";
import { toast } from "sonner";

import { apiFetch } from "../../services/api";

export default function EsqueciSenhaPage() {
  const [email, setEmail] = useState("");
  const [enviado, setEnviado] = useState(false);
  const [carregando, setCarregando] = useState(false);

  async function solicitar(evento: React.FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    try {
      setCarregando(true);
      const resposta = await apiFetch("/auth/esqueci-senha", {
        method: "POST",
        body: JSON.stringify({ email }),
      });
      setEnviado(true);
      toast.success(resposta.mensagem);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Erro ao solicitar recuperação.");
    } finally {
      setCarregando(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F5F7FA] px-4">
      <section className="w-full max-w-[500px] rounded-3xl border border-gray-100 bg-white p-8 shadow-xl">
        <div className="text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#172E49]/10 text-[#172E49]">
            <KeyRound size={28} />
          </div>
          <h1 className="text-2xl font-bold text-[#172E49]">Recuperar senha</h1>
          <p className="mt-2 text-sm text-gray-500">Informe seu e-mail para receber um link seguro.</p>
        </div>

        {enviado ? (
          <div className="mt-7 rounded-2xl bg-green-50 p-5 text-center text-sm leading-relaxed text-green-800">
            Se o e-mail estiver cadastrado, enviaremos as instruções. Verifique também a caixa de spam.
          </div>
        ) : (
          <form onSubmit={solicitar} className="mt-7">
            <label className="text-sm font-bold text-gray-700">E-mail</label>
            <div className="relative mt-2">
              <Mail size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
              <input required type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className="h-12 w-full rounded-xl border border-gray-200 bg-[#F5F7FA] pl-11 pr-4 outline-none focus:border-[#172E49]" />
            </div>
            <button disabled={carregando} className="mt-6 h-12 w-full rounded-xl bg-[#172E49] font-semibold text-white disabled:opacity-60">
              {carregando ? "Enviando..." : "Enviar link de recuperação"}
            </button>
          </form>
        )}

        <a href="/login" className="mt-5 block text-center text-sm font-bold text-[#172E49]">Voltar ao login</a>
      </section>
    </main>
  );
}
