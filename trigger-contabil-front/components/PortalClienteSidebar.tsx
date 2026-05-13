"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

const menu = [
  { href: "/portal-cliente/dashboard", label: "Dashboard" },
  { href: "/portal-cliente/documentos", label: "Documentos" },
  { href: "/portal-cliente/notificacoes", label: "Notificações" },
  { href: "/portal-cliente/comunicados", label: "Comunicados" },
  { href: "/portal-cliente/perfil", label: "Perfil" },
];

export function PortalClienteSidebar() {
  const pathname = usePathname();
  const router = useRouter();

  const [nomeCliente, setNomeCliente] = useState("Cliente");

  useEffect(() => {
    const usuarioSalvo = localStorage.getItem("usuario");

    if (usuarioSalvo) {
      const usuario = JSON.parse(usuarioSalvo);

      if (usuario?.nome) {
        setNomeCliente(usuario.nome);
      }
    }
  }, []);

  function sair() {
    localStorage.removeItem("token");
    localStorage.removeItem("usuario");
    router.push("/login");
  }

  return (
    <aside className="fixed left-0 top-0 flex h-screen w-[260px] flex-col bg-[#172E49] px-7 py-12 text-white">
      <div className="mb-10">
        <h1 className="text-4xl font-bold leading-none">Trigger.</h1>
        <p className="mt-1 text-xs font-semibold text-gray-300">Contábil</p>
      </div>

      <div className="mb-10">
        <p className="text-xs uppercase tracking-wide text-gray-400">
          Portal do Cliente
        </p>

        <p className="mt-2 text-base font-bold leading-snug text-white">
          {nomeCliente}
        </p>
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
        <p className="font-semibold">Cliente</p>
        <p className="text-gray-300">Acesso restrito</p>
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