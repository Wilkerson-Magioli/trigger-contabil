"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, LockKeyhole, ShieldCheck } from "lucide-react";
import { toast } from "sonner";

import { apiFetch, logout } from "../../services/api";

function senhaForte(senha: string) {
  return senha.length >= 8 && /[A-Z]/.test(senha) && /[a-z]/.test(senha) && /\d/.test(senha) && /[^A-Za-z0-9]/.test(senha);
}

export default function AlterarSenhaPage() {
  const router = useRouter();
  const [novaSenha, setNovaSenha] = useState("");
  const [confirmarSenha, setConfirmarSenha] = useState("");
  const [mostrar, setMostrar] = useState(false);
  const [carregando, setCarregando] = useState(false);

  async function salvar(evento: React.FormEvent<HTMLFormElement>) {
    evento.preventDefault();

    if (!senhaForte(novaSenha)) {
      toast.warning("Use pelo menos 8 caracteres, com maiúscula, minúscula, número e caractere especial.");
      return;
    }
    if (novaSenha !== confirmarSenha) {
      toast.error("As senhas não conferem.");
      return;
    }

    try {
      setCarregando(true);
      await apiFetch("/auth/alterar-senha", {
        method: "POST",
        body: JSON.stringify({ novaSenha, confirmarSenha }),
      });
      toast.success("Senha atualizada. Entre novamente com a nova senha.");
      logout();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Erro ao atualizar senha.");
    } finally {
      setCarregando(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F5F7FA] px-4">
      <form onSubmit={salvar} className="w-full max-w-[500px] rounded-3xl border border-gray-100 bg-white p-8 shadow-xl">
        <div className="text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#172E49]/10 text-[#172E49]">
            <ShieldCheck size={28} />
          </div>
          <h1 className="text-2xl font-bold text-[#172E49]">Crie uma senha segura</h1>
          <p className="mt-2 text-sm text-gray-500">Esta troca é obrigatória para proteger sua conta.</p>
        </div>

        <div className="mt-7 rounded-2xl bg-blue-50 p-4 text-sm text-blue-900">
          Mínimo de 8 caracteres, incluindo letra maiúscula, letra minúscula, número e caractere especial.
        </div>

        {[{ label: "Nova senha", value: novaSenha, setter: setNovaSenha }, { label: "Confirmar nova senha", value: confirmarSenha, setter: setConfirmarSenha }].map((campo) => (
          <label key={campo.label} className="mt-5 block text-sm font-bold text-gray-700">
            {campo.label}
            <div className="relative mt-2">
              <LockKeyhole size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                required
                type={mostrar ? "text" : "password"}
                value={campo.value}
                onChange={(evento) => campo.setter(evento.target.value)}
                autoComplete="new-password"
                className="h-12 w-full rounded-xl border border-gray-200 bg-[#F5F7FA] pl-11 pr-12 outline-none focus:border-[#172E49]"
              />
              <button type="button" onClick={() => setMostrar((valor) => !valor)} aria-label={mostrar ? "Ocultar senha" : "Mostrar senha"} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400">
                {mostrar ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </label>
        ))}

        <button disabled={carregando} className="mt-7 h-12 w-full rounded-xl bg-[#172E49] font-semibold text-white disabled:opacity-60">
          {carregando ? "Atualizando..." : "Atualizar senha"}
        </button>
        <button type="button" onClick={() => { logout(); router.push("/login"); }} className="mt-3 w-full py-2 text-sm font-semibold text-gray-500">Voltar ao login</button>
      </form>
    </main>
  );
}
