"use client";

import { useEffect, useState } from "react";
import type { Anexo } from "@/lib/types";
import { ehImagem, formatarTamanho } from "@/lib/formato";
import { excluirAnexo } from "@/actions/documentos";

export function GaleriaAnexos({
  anexos,
  podeRemover,
}: {
  anexos: Anexo[];
  podeRemover: boolean;
}) {
  const imagens = anexos.filter((a) => ehImagem(a.mime));
  const [aberta, setAberta] = useState<number | null>(null);

  useEffect(() => {
    if (aberta === null) return;
    function aoTeclar(evento: KeyboardEvent) {
      if (evento.key === "Escape") setAberta(null);
      if (evento.key === "ArrowRight")
        setAberta((i) => (i === null ? null : (i + 1) % imagens.length));
      if (evento.key === "ArrowLeft")
        setAberta((i) =>
          i === null ? null : (i - 1 + imagens.length) % imagens.length,
        );
    }
    window.addEventListener("keydown", aoTeclar);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", aoTeclar);
      document.body.style.overflow = "";
    };
  }, [aberta, imagens.length]);

  if (anexos.length === 0) {
    return (
      <p className="py-6 text-center text-sm text-muted">
        Nenhum arquivo anexado a este documento.
      </p>
    );
  }

  return (
    <>
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {anexos.map((anexo) => {
          const indiceImagem = imagens.findIndex((i) => i.id === anexo.id);
          return (
            <li
              key={anexo.id}
              className="group relative overflow-hidden rounded-lg border"
              style={{ borderColor: "var(--border-strong)" }}
            >
              {ehImagem(anexo.mime) ? (
                <button
                  type="button"
                  onClick={() => setAberta(indiceImagem)}
                  className="block w-full cursor-zoom-in"
                  aria-label={`Ampliar ${anexo.nome_original}`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={`/api/anexos/${anexo.id}`}
                    alt={anexo.nome_original}
                    loading="lazy"
                    className="aspect-4/3 w-full object-cover transition group-hover:opacity-90"
                    style={{ background: "var(--surface-2)" }}
                  />
                </button>
              ) : (
                <a
                  href={`/api/anexos/${anexo.id}`}
                  target="_blank"
                  rel="noreferrer"
                  className="grid aspect-4/3 place-items-center gap-1 transition group-hover:opacity-80"
                  style={{ background: "var(--surface-2)" }}
                >
                  <svg viewBox="0 0 24 24" className="size-9 text-muted" fill="none" stroke="currentColor" strokeWidth="1.4">
                    <path d="M6 3h7l5 5v13H6z" />
                    <path d="M13 3v5h5" />
                  </svg>
                  <span className="text-[11px] font-bold text-muted">PDF</span>
                </a>
              )}

              <div className="px-2 py-1.5">
                <p className="truncate text-[11px] font-medium" title={anexo.nome_original}>
                  {anexo.nome_original}
                </p>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] text-muted">
                    {formatarTamanho(anexo.tamanho)}
                  </span>
                  <a
                    href={`/api/anexos/${anexo.id}?baixar=1`}
                    className="text-[11px] font-medium text-muted underline underline-offset-2 hover:text-texto"
                  >
                    baixar
                  </a>
                </div>
              </div>

              {podeRemover && (
                <form action={excluirAnexo}>
                  <input type="hidden" name="anexo_id" value={anexo.id} />
                  <button
                    type="submit"
                    aria-label={`Remover ${anexo.nome_original}`}
                    className="absolute top-1.5 right-1.5 grid size-6 place-items-center rounded-full text-white opacity-0 transition group-hover:opacity-90 focus-visible:opacity-100"
                    style={{ background: "#00000099" }}
                  >
                    <svg viewBox="0 0 24 24" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                      <path d="M6 6l12 12M18 6 6 18" />
                    </svg>
                  </button>
                </form>
              )}
            </li>
          );
        })}
      </ul>

      {aberta !== null && imagens[aberta] && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={imagens[aberta].nome_original}
          onClick={() => setAberta(null)}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-4 p-4"
          style={{ background: "#000000e6" }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={`/api/anexos/${imagens[aberta].id}`}
            alt={imagens[aberta].nome_original}
            className="max-h-[80dvh] max-w-full rounded-lg object-contain"
            onClick={(e) => e.stopPropagation()}
          />
          <p className="text-center text-sm text-white/80">
            {imagens[aberta].nome_original}
            {imagens.length > 1 && (
              <span className="ml-2 text-white/50">
                {aberta + 1} de {imagens.length}
              </span>
            )}
          </p>

          <button
            type="button"
            onClick={() => setAberta(null)}
            aria-label="Fechar"
            className="absolute top-4 right-4 grid size-10 place-items-center rounded-full text-white"
            style={{ background: "#ffffff26" }}
          >
            <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M6 6l12 12M18 6 6 18" />
            </svg>
          </button>
        </div>
      )}
    </>
  );
}
