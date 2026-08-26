import { apiUrl } from "./api";

export type AdministradorPlataforma = { id: number; nome: string; email: string };

export async function platformFetch(endpoint: string, options: RequestInit = {}) {
  const token = typeof window === "undefined" ? null : sessionStorage.getItem("platformToken");
  const response = await fetch(apiUrl(endpoint), {
    ...options,
    headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}), ...options.headers },
  });
  const data = await response.json().catch(() => null);
  if (!response.ok) throw new Error(data?.erro || "Erro na requisição administrativa.");
  return data;
}

export function salvarSessaoPlataforma(token: string, administrador: AdministradorPlataforma) {
  sessionStorage.setItem("platformToken", token);
  sessionStorage.setItem("platformAdmin", JSON.stringify(administrador));
}

export function buscarAdministradorPlataforma(): AdministradorPlataforma | null {
  if (typeof window === "undefined") return null;
  const valor = sessionStorage.getItem("platformAdmin");
  try { return valor ? JSON.parse(valor) : null; } catch { return null; }
}

export function removerSessaoPlataforma() {
  sessionStorage.removeItem("platformToken");
  sessionStorage.removeItem("platformAdmin");
}
