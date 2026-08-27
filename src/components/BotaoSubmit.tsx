"use client";

import { useFormStatus } from "react-dom";

interface Props {
  children: React.ReactNode;
  className?: string;
  carregando?: string;
}

/**
 * Botão de envio que se desabilita sozinho enquanto a Server Action roda.
 * Sem isso é fácil cadastrar o mesmo documento duas vezes com duplo clique.
 */
export function BotaoSubmit({
  children,
  className = "btn btn-principal",
  carregando = "Salvando…",
}: Props) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className={className} disabled={pending}>
      {pending ? (
        <>
          <span
            aria-hidden
            className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent"
          />
          {carregando}
        </>
      ) : (
        children
      )}
    </button>
  );
}
