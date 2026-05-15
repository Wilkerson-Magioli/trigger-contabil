"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Building2, FileText, ShieldCheck } from "lucide-react";

export default function HomePage() {
  const router = useRouter();

  function irParaLogin() {
    router.push("/login");
  }

  useEffect(() => {
    function aoPressionarTecla() {
      irParaLogin();
    }

    window.addEventListener("keydown", aoPressionarTecla);

    return () => {
      window.removeEventListener("keydown", aoPressionarTecla);
    };
  }, []);

  return (
    <main
      onClick={irParaLogin}
      className="flex min-h-screen cursor-pointer items-center justify-center bg-[#172E49] px-6 text-white"
    >
      <section className="w-full max-w-[980px]">
        <div className="mb-16">
          <h1 className="text-6xl font-bold leading-none md:text-7xl">
            Trigger.
          </h1>

          <p className="mt-3 text-lg font-semibold text-blue-100">
            Contábil
          </p>
        </div>

        <div className="max-w-[720px]">
          <h2 className="text-4xl font-bold leading-tight md:text-5xl">
            Gestão contábil moderna para escritório e cliente.
          </h2>

          <p className="mt-6 text-base leading-relaxed text-blue-100 md:text-lg">
            Acesse documentos, notificações, comunicados, tarefas e rotinas
            financeiras em uma plataforma integrada.
          </p>
        </div>

        <div className="mt-14 grid gap-4 md:grid-cols-3">
          <div className="rounded-2xl bg-white/10 p-5">
            <Building2 size={28} />
            <p className="mt-4 font-bold">Área interna</p>
            <p className="mt-1 text-sm text-blue-100">
              Controle completo para funcionários.
            </p>
          </div>

          <div className="rounded-2xl bg-white/10 p-5">
            <FileText size={28} />
            <p className="mt-4 font-bold">Portal do cliente</p>
            <p className="mt-1 text-sm text-blue-100">
              Documentos, comunicados e envio de arquivos.
            </p>
          </div>

          <div className="rounded-2xl bg-white/10 p-5">
            <ShieldCheck size={28} />
            <p className="mt-4 font-bold">Sistema seguro</p>
            <p className="mt-1 text-sm text-blue-100">
              Acesso separado por perfil de usuário.
            </p>
          </div>
        </div>

        <div className="mt-16 flex items-center gap-3 text-sm font-semibold text-blue-100">
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10">
            <ArrowRight size={18} />
          </span>

          <span>Pressione qualquer tecla ou clique para acessar o login</span>
        </div>
      </section>
    </main>
  );
}