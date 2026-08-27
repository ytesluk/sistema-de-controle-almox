"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { ROTULO_SITUACAO, SITUACOES, TIPOS_DOCUMENTO } from "@/lib/types";

interface Props {
  acao: string;
  valores: {
    busca: string;
    tipo: string;
    situacao: string;
    de: string;
    ate: string;
  };
  mostrarTipo?: boolean;
}

export function FiltrosDocumentos({ acao, valores, mostrarTipo = true }: Props) {
  const form = useRef<HTMLFormElement>(null);
  const [abertos, setAbertos] = useState(
    Boolean(valores.de || valores.ate || valores.tipo !== "todos"),
  );

  const temFiltro =
    Boolean(valores.busca || valores.de || valores.ate) ||
    valores.tipo !== "todos" ||
    valores.situacao !== "todas";

  // Selecionar num <select> já aplica o filtro; o botão fica para o campo de texto.
  const aplicar = () => form.current?.requestSubmit();

  return (
    <form ref={form} action={acao} method="get" className="cartao space-y-3 p-4">
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative min-w-0 flex-1">
          <svg
            viewBox="0 0 24 24"
            aria-hidden
            className="pointer-events-none absolute top-1/2 left-3 size-4.5 -translate-y-1/2 text-muted"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          >
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" />
          </svg>
          <input
            name="busca"
            defaultValue={valores.busca}
            className="campo pl-10"
            placeholder="Número, NS, OM ou observação…"
            aria-label="Buscar"
          />
        </div>

        <select
          name="situacao"
          defaultValue={valores.situacao}
          onChange={aplicar}
          className="campo sm:w-44"
          aria-label="Situação"
        >
          <option value="todas">Todas as situações</option>
          {SITUACOES.map((s) => (
            <option key={s} value={s}>
              {ROTULO_SITUACAO[s]}
            </option>
          ))}
        </select>

        <button type="submit" className="btn btn-principal shrink-0">
          Buscar
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => setAbertos((v) => !v)}
          className="link-sutil text-xs font-medium"
          aria-expanded={abertos}
        >
          {abertos ? "− menos filtros" : "+ mais filtros"}
        </button>
        {temFiltro && (
          <Link href={acao} className="link-sutil text-xs font-medium">
            limpar filtros
          </Link>
        )}
      </div>

      {abertos && (
        <div className="grid gap-3 sm:grid-cols-3">
          {mostrarTipo && (
            <div>
              <label className="rotulo" htmlFor="filtro-tipo">
                Tipo
              </label>
              <select
                id="filtro-tipo"
                name="tipo"
                defaultValue={valores.tipo}
                onChange={aplicar}
                className="campo"
              >
                <option value="todos">Todos os tipos</option>
                {TIPOS_DOCUMENTO.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
          )}
          <div>
            <label className="rotulo" htmlFor="filtro-de">
              Data a partir de
            </label>
            <input
              id="filtro-de"
              type="date"
              name="de"
              defaultValue={valores.de}
              onChange={aplicar}
              className="campo"
            />
          </div>
          <div>
            <label className="rotulo" htmlFor="filtro-ate">
              Data até
            </label>
            <input
              id="filtro-ate"
              type="date"
              name="ate"
              defaultValue={valores.ate}
              onChange={aplicar}
              className="campo"
            />
          </div>
        </div>
      )}
    </form>
  );
}
