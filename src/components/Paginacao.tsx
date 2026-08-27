import Link from "next/link";

interface Props {
  base: string;
  parametros: Record<string, string | undefined>;
  pagina: number;
  paginas: number;
  total: number;
}

function comPagina(
  base: string,
  parametros: Record<string, string | undefined>,
  pagina: number,
) {
  const query = new URLSearchParams();
  for (const [chave, valor] of Object.entries(parametros)) {
    if (valor) query.set(chave, valor);
  }
  if (pagina > 1) query.set("pagina", String(pagina));
  const texto = query.toString();
  return texto ? `${base}?${texto}` : base;
}

export function Paginacao({ base, parametros, pagina, paginas, total }: Props) {
  return (
    <div className="sobre-foto flex flex-wrap items-center justify-between gap-3">
      <p className="text-xs text-muted">
        {total === 0
          ? "Nenhum registro"
          : `${total} registro${total > 1 ? "s" : ""} · página ${pagina} de ${paginas}`}
      </p>

      {paginas > 1 && (
        <nav className="flex gap-2" aria-label="Paginação">
          {pagina > 1 && (
            <Link
              href={comPagina(base, parametros, pagina - 1)}
              className="btn btn-neutro px-3 py-2 text-xs"
            >
              ← Anterior
            </Link>
          )}
          {pagina < paginas && (
            <Link
              href={comPagina(base, parametros, pagina + 1)}
              className="btn btn-neutro px-3 py-2 text-xs"
            >
              Próxima →
            </Link>
          )}
        </nav>
      )}
    </div>
  );
}
