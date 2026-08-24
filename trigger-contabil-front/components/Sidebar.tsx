"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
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
];

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [usuario, setUsuario] = useState<UsuarioLogado | null>(null);

  useEffect(() => {
    setUsuario(buscarUsuario());
  }, []);

  const menuPermitido = menu.filter((item) =>
    temPermissao(usuario?.nivelAcesso, item.permissao as Permissao)
  );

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
        {menuPermitido.map((item) => {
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
  );
}
