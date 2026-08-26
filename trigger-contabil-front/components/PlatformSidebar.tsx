"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { BarChart3, Building2, ExternalLink, LogOut } from "lucide-react";
import { buscarAdministradorPlataforma, removerSessaoPlataforma } from "../services/platformApi";

export function PlatformSidebar() {
  const router = useRouter();
  const administrador = buscarAdministradorPlataforma();

  function sair() {
    removerSessaoPlataforma();
    router.push("/admin/login");
  }

  return (
    <aside className="fixed inset-x-0 top-0 z-40 flex min-h-16 items-center justify-between bg-[#0E2036] px-4 text-white shadow-lg lg:inset-y-0 lg:right-auto lg:w-[260px] lg:flex-col lg:items-stretch lg:px-7 lg:py-10">
      <div>
        <p className="text-2xl font-black leading-none lg:text-4xl">Trigger.</p>
        <p className="mt-1 text-[10px] font-semibold text-blue-200 lg:text-xs">Administração SaaS</p>
      </div>

      <nav className="hidden flex-1 space-y-3 pt-12 lg:block">
        <Link href="/plataforma" className="flex items-center gap-3 rounded-xl bg-white/10 px-3 py-3 text-sm font-bold">
          <BarChart3 size={18} /> Visão geral
        </Link>
        <a href="#organizacoes" className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm text-gray-200 hover:bg-white/10">
          <Building2 size={18} /> Organizações
        </a>
      </nav>

      <div className="flex items-center gap-2 lg:block lg:border-t lg:border-white/20 lg:pt-5">
        <a href="/login" target="_blank" rel="noreferrer" className="flex items-center gap-2 rounded-xl bg-emerald-400/15 px-3 py-2 text-xs font-bold text-emerald-200 hover:bg-emerald-400/25 lg:w-full lg:py-3">
          <ExternalLink size={16} /> <span className="hidden sm:inline">Acessar demonstração</span><span className="sm:hidden">Demo</span>
        </a>
        <button type="button" onClick={sair} className="mt-0 flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-gray-200 hover:bg-white/10 lg:mt-3 lg:w-full lg:py-3">
          <LogOut size={16} /> Sair
        </button>
        <p className="mt-5 hidden text-xs text-gray-400 lg:block">{administrador?.nome || "Administrador Trigger SaaS"}</p>
      </div>
    </aside>
  );
}
