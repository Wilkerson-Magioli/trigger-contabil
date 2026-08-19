"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { removerToken, removerUsuario } from "../services/api";

const menu = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/clientes", label: "Clientes" },
  { href: "/tarefas", label: "Tarefas" },
  { href: "/documentos", label: "Documentos" },
  { href: "/financeiro", label: "Financeiro" },
  { href: "/notificacoes", label: "Notificações" },
  { href: "/comunicados", label: "Comunicados" },
  { href: "/arquivos", label: "Arquivos" },
];

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();

  function sair() {
    removerToken();
    removerUsuario();
    router.push("/login");
  }

  return (
    <aside className="fixed left-0 top-0 flex h-screen w-[260px] flex-col bg-[#172E49] px-7 py-12 text-white">
      <div className="mb-12">
        <h1 className="text-4xl font-bold leading-none">Trigger.</h1>
        <p className="mt-1 text-xs font-semibold text-gray-300">Contábil</p>
      </div>

      <nav className="flex-1 space-y-3">
        {menu.map((item) => {
          const ativo = pathname === item.href;

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`block rounded-md px-2 py-1 text-sm transition ${
                ativo
                  ? "bg-white/10 font-bold text-white"
                  : "text-gray-200 hover:bg-white/10 hover:text-white"
              }`}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-white/30 pt-5 text-sm">
        <p className="font-semibold">Wilkerson</p>
        <p className="text-gray-300">Administrador</p>
        <p className="text-gray-300">Trigger Contábil</p>

        <button
          type="button"
          onClick={sair}
          className="mt-3 font-semibold text-white hover:underline"
        >
          Sair
        </button>

        <p className="mt-5 text-xs text-gray-300">Trigger Contábil</p>
        <p className="text-xs text-gray-300">v1.0.0</p>
      </div>
    </aside>
  );
}
