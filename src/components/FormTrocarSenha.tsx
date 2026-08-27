"use client";

import { useActionState } from "react";
import { alterarPropriaSenha, type EstadoForm } from "@/actions/auth";
import { BotaoSubmit } from "./BotaoSubmit";
import { Aviso } from "./Aviso";

const INICIAL: EstadoForm = {};

export function FormTrocarSenha() {
  const [estado, acao] = useActionState(alterarPropriaSenha, INICIAL);

  return (
    <form action={acao} className="space-y-4">
      {estado.erro && <Aviso tom="erro">{estado.erro}</Aviso>}
      {estado.ok && <Aviso tom="sucesso">{estado.ok}</Aviso>}

      <div>
        <label className="rotulo" htmlFor="atual">
          Senha atual
        </label>
        <input
          id="atual"
          name="atual"
          type="password"
          className="campo"
          required
          autoComplete="current-password"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="rotulo" htmlFor="nova">
            Nova senha
          </label>
          <input
            id="nova"
            name="nova"
            type="password"
            className="campo"
            required
            minLength={8}
            autoComplete="new-password"
          />
          <p className="ajuda">Mínimo de 8 caracteres.</p>
        </div>
        <div>
          <label className="rotulo" htmlFor="confirmacao">
            Repetir a nova senha
          </label>
          <input
            id="confirmacao"
            name="confirmacao"
            type="password"
            className="campo"
            required
            minLength={8}
            autoComplete="new-password"
          />
        </div>
      </div>

      <div className="flex justify-end">
        <BotaoSubmit>Alterar senha</BotaoSubmit>
      </div>
    </form>
  );
}
