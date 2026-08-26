"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import {
  buscarUsuario,
  removerToken,
  removerUsuario,
  UsuarioLogado,
} from "../services/api";
import { nomeNivel, Permissao, temPermissao } from "../services/permissions";

const menu = [
  { href: "/dashboard", label: "Dashboard", permissao: "DASHBOARD" },
  { href: "/clientes", label: "Clientes", permissao: "CLIENTES" },
  { href: "/tarefas", label: "Tarefas", permissao: "TAREFAS" },
  { href: "/documentos", label: "Documentos", permissao: "DOCUMENTOS" },
  { href: "/financeiro", label: "Financeiro", permissao: "FINANCEIRO" },
  { href: "/notificacoes", label: "Notificações", permissao: "NOTIFICACOES" },
  { href: "/comunicados", label: "Comunicados", permissao: "COMUNICADOS" },
  { href: "/arquivos", label: "Arquivos", permissao: "ARQUIVOS" },
  { href: "/relatorios", label: "Relatórios", permissao: "RELATORIOS" },
  { href: "/usuarios", label: "Usuários", permissao: "USUARIOS" },
  { href: "/assinatura", label: "Plano e assinatura", permissao: "USUARIOS" },
];

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [usuario, setUsuario] = useState<UsuarioLogado | null>(null);
  const [menuAberto, setMenuAberto] = useState(false);

  useEffect(() => {
    setUsuario(buscarUsuario());
  }, []);

  useEffect(() => setMenuAberto(false), [pathname]);

  const menuPermitido = menu.filter((item) =>
    temPermissao(usuario?.nivelAcesso, item.permissao as Permissao)
  );

  function sair() {
    removerToken();
    removerUsuario();
    router.push("/login");
  }

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-40 flex h-16 items-center justify-between bg-[#172E49] px-4 text-white shadow-lg lg:hidden">
        <div><p className="text-xl font-bold leading-none">Trigger.</p><p className="text-[10px] text-gray-300">Contábil</p></div>
        <button type="button" onClick={() => setMenuAberto(true)} aria-label="Abrir menu" className="rounded-lg p-2 hover:bg-white/10"><Menu size={25} /></button>
      </header>
      {menuAberto && <button type="button" aria-label="Fechar menu" onClick={() => setMenuAberto(false)} className="fixed inset-0 z-40 bg-black/50 lg:hidden" />}
      <aside className={`fixed left-0 top-0 z-50 flex h-dvh w-[260px] flex-col overflow-y-auto bg-[#172E49] px-7 py-8 text-white transition-transform duration-200 lg:z-30 lg:h-screen lg:translate-x-0 lg:py-12 ${menuAberto ? "translate-x-0" : "-translate-x-full"}`}>
      <button type="button" onClick={() => setMenuAberto(false)} aria-label="Fechar menu" className="absolute right-4 top-4 rounded-lg p-2 hover:bg-white/10 lg:hidden"><X size={22} /></button>
      <div className="mb-12">
        <h1 className="text-4xl font-bold leading-none">Trigger.</h1>
        <p className="mt-1 text-xs font-semibold text-gray-300">Contábil</p>
      </div>

      <nav className="flex-1 space-y-3">
        {menuPermitido.map((item) => {
          const ativo = pathname === item.href;

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMenuAberto(false)}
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
        <p className="font-semibold">{usuario?.nome || "Funcionário"}</p>
        <p className="text-gray-300">{nomeNivel(usuario?.nivelAcesso)}</p>
        <p className="text-gray-300">{usuario?.organizacao?.nome || "Organização"}</p>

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
    </>
  );
}
