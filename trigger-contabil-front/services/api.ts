const API_URL = process.env.NEXT_PUBLIC_API_URL;

if (!API_URL) {
  throw new Error("NEXT_PUBLIC_API_URL não foi definida no .env.local");
}

export async function apiFetch(endpoint: string, options: RequestInit = {}) {
  const token =
    typeof window !== "undefined" ? localStorage.getItem("token") : null;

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

  if (!response.ok) {
    throw new Error(data?.erro || data?.message || "Erro na requisição");
  }

  return data;
}

export function salvarToken(token: string) {
  localStorage.setItem("token", token);
}

export function buscarToken() {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("token");
}

export function removerToken() {
  localStorage.removeItem("token");
}