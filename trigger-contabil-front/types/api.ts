export type ClienteResumo = {
  id: number;
  nome?: string;
  razaoSocial?: string;
  nomeFantasia?: string;
};

export function nomeCliente(
  cliente?: ClienteResumo | null,
  fallback = "Não definido"
) {
  return (
    cliente?.nomeFantasia ||
    cliente?.razaoSocial ||
    cliente?.nome ||
    fallback
  );
}
