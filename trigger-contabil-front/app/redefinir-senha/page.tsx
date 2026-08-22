"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Eye, EyeOff, LockKeyhole, ShieldCheck } from "lucide-react";
import { toast } from "sonner";

import { apiFetch } from "../../services/api";

function senhaForte(senha: string) {
  return senha.length >= 8 && /[A-Z]/.test(senha) && /[a-z]/.test(senha) && /\d/.test(senha) && /[^A-Za-z0-9]/.test(senha);
}

function FormularioRedefinicao() {
  const router = useRouter();
  const params = useSearchParams();
  const token = params.get("token") || "";
  const [novaSenha, setNovaSenha] = useState("");
  const [confirmarSenha, setConfirmarSenha] = useState("");
  const [mostrar, setMostrar] = useState(false);
  const [carregando, setCarregando] = useState(false);

  async function redefinir(evento: React.FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    if (!token) return toast.error("Link de recuperação inválido.");
    if (!senhaForte(novaSenha)) return toast.warning("Use 8 ou mais caracteres, com maiúscula, minúscula, número e caractere especial.");
    if (novaSenha !== confirmarSenha) return toast.error("As senhas não conferem.");

    try {
      setCarregando(true);
      await apiFetch("/auth/redefinir-senha", {
        method: "POST",
        body: JSON.stringify({ token, novaSenha, confirmarSenha }),
      });
      toast.success("Senha redefinida com sucesso.");
      router.push("/login");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Erro ao redefinir senha.");
    } finally {
      setCarregando(false);
    }
  }

  return (
    <form onSubmit={redefinir} className="w-full max-w-[500px] rounded-3xl border border-gray-100 bg-white p-8 shadow-xl">
      <div className="text-center">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#172E49]/10 text-[#172E49]"><ShieldCheck size={28} /></div>
        <h1 className="text-2xl font-bold text-[#172E49]">Redefinir senha</h1>
        <p className="mt-2 text-sm text-gray-500">Crie uma nova senha segura para sua conta.</p>
      </div>
      <div className="mt-6 rounded-2xl bg-blue-50 p-4 text-sm text-blue-900">Mínimo de 8 caracteres, com maiúscula, minúscula, número e caractere especial.</div>
      {[{ nome: "Nova senha", valor: novaSenha, alterar: setNovaSenha }, { nome: "Confirmar nova senha", valor: confirmarSenha, alterar: setConfirmarSenha }].map((campo) => (
        <label key={campo.nome} className="mt-5 block text-sm font-bold text-gray-700">
          {campo.nome}
          <div className="relative mt-2">
            <LockKeyhole size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
            <input required type={mostrar ? "text" : "password"} autoComplete="new-password" value={campo.valor} onChange={(e) => campo.alterar(e.target.value)} className="h-12 w-full rounded-xl border border-gray-200 bg-[#F5F7FA] pl-11 pr-12 outline-none focus:border-[#172E49]" />
            <button type="button" onClick={() => setMostrar((v) => !v)} aria-label={mostrar ? "Ocultar senha" : "Mostrar senha"} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400">{mostrar ? <EyeOff size={18} /> : <Eye size={18} />}</button>
          </div>
        </label>
      ))}
      <button disabled={carregando || !token} className="mt-7 h-12 w-full rounded-xl bg-[#172E49] font-semibold text-white disabled:opacity-60">{carregando ? "Redefinindo..." : "Redefinir senha"}</button>
      {!token && <p className="mt-4 text-center text-sm text-red-600">Este link não possui um token válido.</p>}
    </form>
  );
}

export default function RedefinirSenhaPage() {
  return <main className="flex min-h-screen items-center justify-center bg-[#F5F7FA] px-4"><Suspense fallback={<p>Carregando...</p>}><FormularioRedefinicao /></Suspense></main>;
}
