import Link from "next/link";
import type { DocumentoComAutor } from "@/lib/types";
import { formatarData, identificacao } from "@/lib/formato";
import { EtiquetaSituacao, EtiquetaTipo } from "./Etiquetas";

function Clipe({ total }: { total: number }) {
  if (total === 0) {
    return <span className="text-xs text-muted">—</span>;
  }
  return (
    <span className="inline-flex items-center gap-1 text-xs font-semibold text-muted">
      <svg
        viewBox="0 0 24 24"
        className="size-3.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      >
        <path d="M20.4 11.5 12 19.9a5 5 0 0 1-7.1-7.1l8.5-8.4a3.3 3.3 0 0 1 4.7 4.7l-8.4 8.5a1.7 1.7 0 0 1-2.4-2.4l7.8-7.7" />
      </svg>
      {total}
    </span>
  );
}

export function ListaDocumentos({
  documentos,
  mostrarTipo = true,
  mostrarNs = true,
  vazio = "Nenhum documento encontrado.",
}: {
  documentos: DocumentoComAutor[];
  mostrarTipo?: boolean;
  /** Descargas não têm NS de acompanhamento: a coluna some na tela delas. */
  mostrarNs?: boolean;
  vazio?: string;
}) {
  if (documentos.length === 0) {
    return (
      <div className="cartao px-6 py-14 text-center">
        <p className="text-sm text-muted">{vazio}</p>
      </div>
    );
  }

  return (
    <>
      {/* Telas grandes: tabela densa, boa para conferir muitos registros. */}
      <div className="cartao rolagem-suave hidden overflow-x-auto md:block">
        <table className="w-full text-left text-sm">
          <thead>
            <tr
              className="border-b text-[11px] font-semibold tracking-wider text-muted uppercase"
              style={{ borderColor: "var(--border)" }}
            >
              {mostrarTipo && <th className="px-4 py-3">Tipo</th>}
              <th className="px-4 py-3">Número</th>
              {mostrarNs && <th className="px-4 py-3">NS</th>}
              <th className="px-4 py-3">Data</th>
              <th className="px-4 py-3">Origem / Destino</th>
              <th className="px-4 py-3">Situação</th>
              <th className="px-4 py-3">Anexos</th>
              <th className="px-4 py-3">Cadastrou</th>
            </tr>
          </thead>
          <tbody>
            {documentos.map((doc) => (
              <tr
                key={doc.id}
                className="border-b transition last:border-0 hover:bg-surface-2"
                style={{ borderColor: "var(--border)" }}
              >
                {mostrarTipo && (
                  <td className="px-4 py-3">
                    <EtiquetaTipo tipo={doc.tipo} />
                  </td>
                )}
                <td className="px-4 py-3">
                  <Link
                    href={`/documentos/${doc.id}`}
                    className="font-semibold tracking-tight transition hover:underline"
                  >
                    {doc.numero}
                  </Link>
                </td>
                {mostrarNs && (
                  <td className="px-4 py-3 text-muted tabular-nums">
                    {doc.ns_numero || "—"}
                  </td>
                )}
                <td className="px-4 py-3 text-muted tabular-nums">
                  {formatarData(doc.data_documento)}
                </td>
                <td className="max-w-52 truncate px-4 py-3 text-muted">
                  {doc.om_origem || doc.om_destino
                    ? [doc.om_origem, doc.om_destino].filter(Boolean).join(" → ")
                    : "—"}
                </td>
                <td className="px-4 py-3">
                  <EtiquetaSituacao situacao={doc.situacao} />
                </td>
                <td className="px-4 py-3">
                  <Clipe total={doc.total_anexos} />
                </td>
                <td className="px-4 py-3 text-xs text-muted">
                  {identificacao(doc.autor_posto, doc.autor_nome)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Celular: cartões, porque tabela larga não cabe na tela. */}
      <ul className="space-y-2.5 md:hidden">
        {documentos.map((doc) => (
          <li key={doc.id}>
            <Link href={`/documentos/${doc.id}`} className="cartao block p-4 transition active:scale-[.99]">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <EtiquetaTipo tipo={doc.tipo} />
                  <span className="text-base font-bold tracking-tight">
                    {doc.numero}
                  </span>
                </div>
                <EtiquetaSituacao situacao={doc.situacao} />
              </div>

              <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-xs">
                {mostrarNs && doc.ns_numero && (
                  <div>
                    <dt className="text-muted">NS</dt>
                    <dd className="font-medium tabular-nums">{doc.ns_numero}</dd>
                  </div>
                )}
                <div>
                  <dt className="text-muted">Data</dt>
                  <dd className="font-medium tabular-nums">
                    {formatarData(doc.data_documento)}
                  </dd>
                </div>
                {(doc.om_origem || doc.om_destino) && (
                  <div className="col-span-2">
                    <dt className="text-muted">Origem / destino</dt>
                    <dd className="truncate font-medium">
                      {[doc.om_origem, doc.om_destino].filter(Boolean).join(" → ")}
                    </dd>
                  </div>
                )}
              </dl>

              <div
                className="mt-3 flex items-center justify-between border-t pt-2.5 text-xs text-muted"
                style={{ borderColor: "var(--border)" }}
              >
                <span>{identificacao(doc.autor_posto, doc.autor_nome)}</span>
                <Clipe total={doc.total_anexos} />
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
