"use client";

import { useActionState, useRef, useState } from "react";
import {
  anexarArquivos,
  excluirDocumento,
  mudarSituacao,
} from "@/actions/documentos";
import type { EstadoForm } from "@/actions/auth";
import { ROTULO_SITUACAO, SITUACOES, type Situacao } from "@/lib/types";
import { BotaoSubmit } from "./BotaoSubmit";
import { Aviso } from "./Aviso";

const INICIAL: EstadoForm = {};

export function SeletorSituacao({
  id,
  atual,
}: {
  id: number;
  atual: Situacao;
}) {
  return (
    <div
      className="inline-flex rounded-lg border p-1"
      style={{ borderColor: "var(--border-strong)", background: "var(--surface-2)" }}
      role="group"
      aria-label="Alterar situação"
    >
      {SITUACOES.map((situacao) => {
        const selecionado = situacao === atual;
        return (
          <form action={mudarSituacao} key={situacao}>
            <input type="hidden" name="id" value={id} />
            <input type="hidden" name="situacao" value={situacao} />
            <button
              type="submit"
              aria-pressed={selecionado}
              disabled={selecionado}
              className="rounded-md px-3 py-1.5 text-xs font-semibold transition disabled:cursor-default"
              style={
                selecionado
                  ? {
                      background: "var(--surface)",
                      color: `var(--${situacao})`,
                      boxShadow: "var(--sombra)",
                    }
                  : { color: "var(--muted)" }
              }
            >
              {ROTULO_SITUACAO[situacao]}
            </button>
          </form>
        );
      })}
    </div>
  );
}

export function BotaoExcluirDocumento({
  id,
  rotulo,
  totalAnexos,
}: {
  id: number;
  rotulo: string;
  totalAnexos: number;
}) {
  return (
    <form
      action={excluirDocumento}
      onSubmit={(evento) => {
        const aviso =
          totalAnexos > 0
            ? `Excluir ${rotulo}?\n\nOs ${totalAnexos} arquivo(s) anexados também serão apagados. Não é possível desfazer.`
            : `Excluir ${rotulo}?\n\nNão é possível desfazer.`;
        if (!window.confirm(aviso)) evento.preventDefault();
      }}
    >
      <input type="hidden" name="id" value={id} />
      <button type="submit" className="btn btn-perigo">
        Excluir
      </button>
    </form>
  );
}

export function FormAnexar({ documentoId }: { documentoId: number }) {
  const [estado, acao] = useActionState(anexarArquivos, INICIAL);
  const entrada = useRef<HTMLInputElement>(null);
  const [quantidade, setQuantidade] = useState(0);
  const [estadoVisto, setEstadoVisto] = useState(estado);
  const [geracao, setGeracao] = useState(0);

  // Ajuste de estado durante a renderização (padrão do React). Assim que o
  // envio termina, zera o contador e troca a key do input, que volta vazio —
  // sem remontar o formulário, o que apagaria a mensagem de sucesso.
  if (estado !== estadoVisto) {
    setEstadoVisto(estado);
    setQuantidade(0);
    setGeracao((g) => g + 1);
  }

  return (
    <form action={acao} className="space-y-3">
      <input type="hidden" name="documento_id" value={documentoId} />
      <input
        key={geracao}
        ref={entrada}
        type="file"
        name="anexos"
        multiple
        accept="image/jpeg,image/png,image/webp,image/heic,application/pdf"
        className="sr-only"
        onChange={(e) => setQuantidade(e.target.files?.length ?? 0)}
      />

      {estado.erro && <Aviso tom="erro">{estado.erro}</Aviso>}
      {estado.ok && <Aviso tom="sucesso">{estado.ok}</Aviso>}

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => entrada.current?.click()}
          className="btn btn-neutro"
        >
          <svg viewBox="0 0 24 24" className="size-4.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 16V4m0 0L7.5 8.5M12 4l4.5 4.5" />
            <path d="M4 15v3.5A1.5 1.5 0 0 0 5.5 20h13a1.5 1.5 0 0 0 1.5-1.5V15" />
          </svg>
          Escolher arquivos
        </button>

        {quantidade > 0 && (
          <>
            <span className="text-sm text-muted">
              {quantidade} arquivo(s) selecionado(s)
            </span>
            <BotaoSubmit carregando="Enviando…">Anexar</BotaoSubmit>
          </>
        )}
      </div>
    </form>
  );
}
