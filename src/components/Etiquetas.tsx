import { ROTULO_SITUACAO, type Situacao, type TipoDocumento } from "@/lib/types";

export function EtiquetaTipo({ tipo }: { tipo: TipoDocumento }) {
  return (
    <span className="etiqueta" data-tipo={tipo}>
      {tipo === "DESCARGA" ? "Descarga" : tipo}
    </span>
  );
}

export function EtiquetaSituacao({ situacao }: { situacao: Situacao }) {
  return (
    <span className="etiqueta" data-situacao={situacao}>
      <span
        aria-hidden
        className="size-1.5 rounded-full"
        style={{ background: "currentColor" }}
      />
      {ROTULO_SITUACAO[situacao] ?? situacao}
    </span>
  );
}
