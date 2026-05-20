"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  buscarToken,
  buscarUsuario,
  TipoAcesso,
  UsuarioLogado,
} from "../../../services/api";

type UseAuthOptions = {
  perfilPermitido?: TipoAcesso;
};

export function useAuth(options?: UseAuthOptions) {
  const router = useRouter();

  const [usuario, setUsuario] = useState<UsuarioLogado | null>(null);
  const [carregandoAuth, setCarregandoAuth] = useState(true);

  useEffect(() => {
    const token = buscarToken();
    const usuarioSalvo = buscarUsuario();

    if (!token || !usuarioSalvo) {
      router.replace("/login");
      return;
    }

    if (
      options?.perfilPermitido &&
      usuarioSalvo.tipoAcesso !== options.perfilPermitido
    ) {
      if (usuarioSalvo.tipoAcesso === "CLIENTE") {
        router.replace("/portal-cliente/dashboard");
      } else {
        router.replace("/dashboard");
      }

      return;
    }

    setUsuario(usuarioSalvo);
    setCarregandoAuth(false);
  }, [router, options?.perfilPermitido]);

  return {
    usuario,
    carregandoAuth,
  };
}