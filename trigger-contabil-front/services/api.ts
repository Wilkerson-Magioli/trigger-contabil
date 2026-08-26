const API_URL = process.env.NEXT_PUBLIC_API_URL;

if (!API_URL) {
  throw new Error("NEXT_PUBLIC_API_URL não foi definida no .env.local");
}

export type TipoAcesso = "FUNCIONARIO" | "CLIENTE";
export type NivelAcesso = "ADMINISTRADOR" | "CONTADOR" | "ASSISTENTE";

export type UsuarioLogado = {
  id: number;
  nome: string;
  email: string;
  tipoAcesso: TipoAcesso;
  nivelAcesso?: NivelAcesso | null;
  senhaPrecisaAlterar?: boolean;
  adminPlataforma?: boolean;
  organizacao?: {
    id: number;
    nome: string;
    slug: string;
    status?: "TESTE" | "ATIVA" | "SUSPENSA" | "CANCELADA";
    tipo?: "DEMONSTRACAO" | "CLIENTE";
    plano?: "DEMONSTRACAO" | "ESSENCIAL" | "PROFISSIONAL";
  } | null;
};

export async function apiFetch(endpoint: string, options: RequestInit = {}) {
  const token = buscarToken();

  const isFormData = options.body instanceof FormData;

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers: {
      ...(isFormData ? {} : { "Content-Type": "application/json" }),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });

  const data = await response.json().catch(() => null);

  if (response.status === 401) {
    const rotaPublicaDeAutenticacao =
      endpoint === "/auth/login" || endpoint === "/auth/criar-conta";

    if (!rotaPublicaDeAutenticacao) {
      logout();
      throw new Error("Sessão expirada. Faça login novamente.");
    }

    throw new Error(data?.erro || "E-mail ou senha inválidos.");
  }

  if (response.status === 403) {
    throw new Error(data?.erro || "Acesso negado para o seu nível de acesso.");
  }

  if (!response.ok) {
    throw new Error(data?.erro || data?.message || "Erro na requisição");
  }

  return data;
}

export function apiUrl(endpoint: string) {
  const caminho = endpoint.startsWith("/") ? endpoint : `/${endpoint}`;
  return `${API_URL}${caminho}`;
}

export function urlArquivo(caminho?: string | null) {
  if (!caminho) return "#";

  const caminhoNormalizado = caminho.replaceAll("\\", "/");
  const marcadorUploads = caminhoNormalizado.lastIndexOf("uploads/");
  const chave =
    marcadorUploads >= 0
      ? caminhoNormalizado.slice(marcadorUploads + "uploads/".length)
      : caminhoNormalizado.split("/").pop();

  if (!chave) return "#";

  const chaveCodificada = chave
    .split("/")
    .map((parte) => encodeURIComponent(parte))
    .join("/");

  return apiUrl(`/uploads/${chaveCodificada}`);
}

export async function abrirArquivoSeguro(caminho?: string | null) {
  const url = urlArquivo(caminho);
  if (url === "#") throw new Error("Arquivo não encontrado.");

  const token = buscarToken();
  const novaAba = window.open("", "_blank");

  try {
    const response = await fetch(url, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });

    if (!response.ok) {
      const data = await response.json().catch(() => null);
      throw new Error(data?.erro || "Erro ao abrir arquivo.");
    }

    const objetoUrl = URL.createObjectURL(await response.blob());
    if (novaAba) novaAba.location.href = objetoUrl;
    else window.open(objetoUrl, "_blank");
    window.setTimeout(() => URL.revokeObjectURL(objetoUrl), 60_000);
  } catch (error) {
    novaAba?.close();
    throw error;
  }
}

export async function baixarArquivoAutenticado(endpoint: string, nomeArquivo: string) {
  const token = buscarToken();
  const response = await fetch(apiUrl(endpoint), {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
  if (!response.ok) {
    const data = await response.json().catch(() => null);
    throw new Error(data?.erro || "Erro ao baixar arquivo.");
  }
  const objetoUrl = URL.createObjectURL(await response.blob());
  const link = document.createElement("a");
  link.href = objetoUrl;
  link.download = nomeArquivo;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(objetoUrl);
}

export function salvarToken(token: string) {
  if (typeof window === "undefined") return;
  localStorage.setItem("token", token);
}

export function buscarToken() {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("token");
}

export function removerToken() {
  if (typeof window === "undefined") return;
  localStorage.removeItem("token");
}

export function salvarUsuario(usuario: UsuarioLogado) {
  if (typeof window === "undefined") return;
  localStorage.setItem("usuario", JSON.stringify(usuario));
  if (usuario.organizacao?.slug) {
    localStorage.setItem("ultimaOrganizacao", usuario.organizacao.slug);
  }
}

export function buscarUltimaOrganizacao() {
  if (typeof window === "undefined") return "trigger-contabil";
  return localStorage.getItem("ultimaOrganizacao") || "trigger-contabil";
}

export function buscarUsuario(): UsuarioLogado | null {
  if (typeof window === "undefined") return null;

  const usuario = localStorage.getItem("usuario");

  if (!usuario) return null;

  try {
    return JSON.parse(usuario) as UsuarioLogado;
  } catch {
    return null;
  }
}

export function removerUsuario() {
  if (typeof window === "undefined") return;
  localStorage.removeItem("usuario");
}

export function logout() {
  if (typeof window === "undefined") return;

  localStorage.removeItem("token");
  localStorage.removeItem("usuario");

  window.location.href = "/login";
}

export function estaLogado() {
  return Boolean(buscarToken() && buscarUsuario());
}

export function usuarioEhCliente() {
  return buscarUsuario()?.tipoAcesso === "CLIENTE";
}

export function usuarioEhFuncionario() {
  return buscarUsuario()?.tipoAcesso === "FUNCIONARIO";
}
