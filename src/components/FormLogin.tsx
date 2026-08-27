"use client";

import { useActionState, useState } from "react";
import { entrar, type EstadoForm } from "@/actions/auth";
import { BotaoSubmit } from "./BotaoSubmit";
import { Aviso } from "./Aviso";

const INICIAL: EstadoForm = {};

export function FormLogin() {
  const [estado, acao] = useActionState(entrar, INICIAL);
  const [mostrarSenha, setMostrarSenha] = useState(false);

  return (
    <form action={acao} className="space-y-4">
      {estado.erro && <Aviso tom="erro">{estado.erro}</Aviso>}

      <div>
        <label className="rotulo" htmlFor="username">
          Usuário
        </label>
        <input
          id="username"
          name="username"
          className="campo"
          autoComplete="username"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          required
          autoFocus
          placeholder="ex.: tesluk"
        />
      </div>

      <div>
        <label className="rotulo" htmlFor="senha">
          Senha
        </label>
        <div className="relative">
          <input
            id="senha"
            name="senha"
            type={mostrarSenha ? "text" : "password"}
            className="campo pr-11"
            autoComplete="current-password"
            required
          />
          <button
            type="button"
            onClick={() => setMostrarSenha((v) => !v)}
            aria-label={mostrarSenha ? "Ocultar senha" : "Mostrar senha"}
            className="absolute inset-y-0 right-0 grid w-11 place-items-center text-muted transition hover:text-texto"
          >
            {mostrarSenha ? (
              <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
                <path d="M3 3l18 18M10.6 10.6a2 2 0 0 0 2.8 2.8" />
                <path d="M6.7 6.9C4.6 8.2 3 10 2 12c1.7 3.4 5.4 6 10 6 1.8 0 3.4-.4 4.8-1.1M9.9 6.2A9.9 9.9 0 0 1 12 6c4.6 0 8.3 2.6 10 6a13 13 0 0 1-3 3.7" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
                <path d="M2 12c1.7-3.4 5.4-6 10-6s8.3 2.6 10 6c-1.7 3.4-5.4 6-10 6s-8.3-2.6-10-6Z" />
                <circle cx="12" cy="12" r="2.6" />
              </svg>
            )}
          </button>
        </div>
      </div>

      <BotaoSubmit className="btn btn-principal w-full" carregando="Entrando…">
        Entrar
      </BotaoSubmit>
    </form>
  );
}
