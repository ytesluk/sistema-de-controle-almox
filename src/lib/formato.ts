const FUSO = "America/Sao_Paulo";

/** "2026-03-14" -> "14/03/2026". Não passa por Date: evita erro de fuso. */
export function formatarData(iso: string | null | undefined): string {
  if (!iso) return "—";
  const [ano, mes, dia] = iso.slice(0, 10).split("-");
  if (!ano || !mes || !dia) return "—";
  return `${dia}/${mes}/${ano}`;
}

/** O SQLite grava datetime('now') em UTC; converte para o horário de Brasília. */
export function formatarDataHora(iso: string | null | undefined): string {
  if (!iso) return "—";
  const data = new Date(`${iso.replace(" ", "T")}Z`);
  if (Number.isNaN(data.getTime())) return "—";
  return data.toLocaleString("pt-BR", {
    timeZone: FUSO,
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function formatarTamanho(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/** Identificação curta do militar: "Sd Tesluk". */
export function identificacao(
  posto: string | null | undefined,
  nome: string | null | undefined,
): string {
  if (!nome) return "—";
  return posto ? `${posto} ${nome}` : nome;
}

export function ehImagem(mime: string): boolean {
  return mime.startsWith("image/");
}
