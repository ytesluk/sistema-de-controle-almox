"use client";

import { useActionState } from "react";
import { configurarPrimeiroAdmin, type EstadoForm } from "@/actions/auth";
import { POSTOS } from "@/lib/types";
import { BotaoSubmit } from "./BotaoSubmit";
import { Aviso } from "./Aviso";

const INICIAL: EstadoForm = {};

export function FormPrimeiroAcesso() {
  const [estado, acao] = useActionState(configurarPrimeiroAdmin, INICIAL);

  return (
    <form action={acao} className="space-y-4">
      {estado.erro && <Aviso tom="erro">{estado.erro}</Aviso>}

      <div className="grid gap-4 sm:grid-cols-[130px_1fr]">
        <div>
          <label className="rotulo" htmlFor="posto">
            Posto / Grad
          </label>
          <select id="posto" name="posto" className="campo" defaultValue="Sd">
            {POSTOS.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="rotulo" htmlFor="nome">
            Nome de guerra
          </label>
          <input id="nome" name="nome" className="campo" required maxLength={60} />
        </div>
      </div>

      <div>
        <label className="rotulo" htmlFor="username">
          Usuário de acesso
        </label>
        <input
          id="username"
          name="username"
          className="campo"
          required
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          pattern="[A-Za-z0-9._\-]{3,32}"
          placeholder="ex.: tesluk"
        />
        <p className="ajuda">Letras, números, ponto, hífen ou _ — de 3 a 32 caracteres.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="rotulo" htmlFor="senha">
            Senha
          </label>
          <input
            id="senha"
            name="senha"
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
            Repetir a senha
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

      <BotaoSubmit className="btn btn-principal w-full" carregando="Criando…">
        Criar administrador e entrar
      </BotaoSubmit>
    </form>
  );
}
