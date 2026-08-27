"use client";

import { useActionState, useState } from "react";
import {
  alterarPerfil,
  alternarAtivo,
  criarUsuario,
  redefinirSenha,
} from "@/actions/usuarios";
import type { EstadoForm } from "@/actions/auth";
import {
  DESCRICAO_PERFIL,
  PERFIS,
  POSTOS,
  ROTULO_PERFIL,
  type Usuario,
} from "@/lib/types";
import { formatarDataHora, identificacao } from "@/lib/formato";
import { BotaoSubmit } from "./BotaoSubmit";
import { Aviso } from "./Aviso";

const INICIAL: EstadoForm = {};
const ALFABETO = "abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789";

/** Senha provisória legível: sem 0/O/1/l, que geram erro ao ditar. */
function gerarSenha(tamanho = 10): string {
  const valores = new Uint32Array(tamanho);
  crypto.getRandomValues(valores);
  return Array.from(valores, (n) => ALFABETO[n % ALFABETO.length]).join("");
}

type UsuarioListado = Usuario & { total_documentos: number };

export function PainelUsuarios({
  usuarios,
  meuId,
}: {
  usuarios: UsuarioListado[];
  meuId: number;
}) {
  const [estadoCriar, acaoCriar] = useActionState(criarUsuario, INICIAL);
  const [senha, setSenha] = useState("");
  const [formAberto, setFormAberto] = useState(false);

  return (
    <div className="space-y-6">
      <section className="cartao overflow-hidden">
        <button
          type="button"
          onClick={() => {
            setFormAberto((v) => !v);
            if (!formAberto && !senha) setSenha(gerarSenha());
          }}
          aria-expanded={formAberto}
          className="flex w-full items-center justify-between gap-3 px-5 py-4 text-left transition hover:bg-surface-2"
        >
          <span>
            <span className="block text-sm font-semibold">
              Cadastrar acesso de um militar
            </span>
            <span className="block text-xs text-muted">
              Crie o usuário e passe a senha provisória pessoalmente.
            </span>
          </span>
          <span
            className="grid size-7 shrink-0 place-items-center rounded-full transition"
            style={{
              background: "var(--accent-soft)",
              color: "var(--accent)",
              transform: formAberto ? "rotate(45deg)" : "none",
            }}
          >
            <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
              <path d="M12 5v14M5 12h14" />
            </svg>
          </span>
        </button>

        {formAberto && (
          <form
            action={acaoCriar}
            className="space-y-4 border-t px-5 py-5"
            style={{ borderColor: "var(--border)" }}
          >
            {estadoCriar.erro && <Aviso tom="erro">{estadoCriar.erro}</Aviso>}
            {estadoCriar.ok && <Aviso tom="sucesso">{estadoCriar.ok}</Aviso>}

            <div className="grid gap-4 sm:grid-cols-[130px_1fr]">
              <div>
                <label className="rotulo" htmlFor="novo-posto">
                  Posto / Grad
                </label>
                <select id="novo-posto" name="posto" className="campo" defaultValue="Sd">
                  {POSTOS.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="rotulo" htmlFor="novo-nome">
                  Nome de guerra
                </label>
                <input id="novo-nome" name="nome" className="campo" required maxLength={60} />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="rotulo" htmlFor="novo-username">
                  Usuário de acesso
                </label>
                <input
                  id="novo-username"
                  name="username"
                  className="campo"
                  required
                  autoCapitalize="none"
                  autoCorrect="off"
                  spellCheck={false}
                  pattern="[A-Za-z0-9._\-]{3,32}"
                  placeholder="ex.: fernandes"
                />
              </div>
              <div>
                <label className="rotulo" htmlFor="novo-senha">
                  Senha provisória
                </label>
                <div className="flex gap-2">
                  <input
                    id="novo-senha"
                    name="senha"
                    className="campo font-mono"
                    required
                    minLength={8}
                    value={senha}
                    onChange={(e) => setSenha(e.target.value)}
                  />
                  <button
                    type="button"
                    onClick={() => setSenha(gerarSenha())}
                    className="btn btn-neutro shrink-0 px-3"
                    title="Gerar outra senha"
                    aria-label="Gerar outra senha"
                  >
                    <svg viewBox="0 0 24 24" className="size-4.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M20 11A8 8 0 0 0 6.3 6.3L4 8.5" />
                      <path d="M4 4v4.5h4.5" />
                      <path d="M4 13a8 8 0 0 0 13.7 4.7L20 15.5" />
                      <path d="M20 20v-4.5h-4.5" />
                    </svg>
                  </button>
                </div>
                <p className="ajuda">Anote antes de salvar: ela não é exibida de novo.</p>
              </div>
            </div>

            <fieldset>
              <legend className="rotulo">Perfil de acesso</legend>
              <div className="grid gap-2 sm:grid-cols-3">
                {PERFIS.map((perfil) => (
                  <label
                    key={perfil}
                    className="flex cursor-pointer gap-2.5 rounded-lg border p-3 transition has-checked:border-accent has-checked:bg-accent-soft"
                    style={{ borderColor: "var(--border-strong)" }}
                  >
                    <input
                      type="radio"
                      name="role"
                      value={perfil}
                      defaultChecked={perfil === "operador"}
                      className="mt-0.5 size-4 shrink-0"
                      style={{ accentColor: "var(--accent)" }}
                    />
                    <span>
                      <span className="block text-sm font-semibold">
                        {ROTULO_PERFIL[perfil]}
                      </span>
                      <span className="block text-xs leading-snug text-muted">
                        {DESCRICAO_PERFIL[perfil]}
                      </span>
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>

            <div className="flex justify-end">
              <BotaoSubmit carregando="Criando…">Criar acesso</BotaoSubmit>
            </div>
          </form>
        )}
      </section>

      <ul className="space-y-2.5">
        {usuarios.map((usuario) => (
          <CartaoUsuario
            key={usuario.id}
            usuario={usuario}
            souEu={usuario.id === meuId}
          />
        ))}
      </ul>
    </div>
  );
}

function CartaoUsuario({
  usuario,
  souEu,
}: {
  usuario: UsuarioListado;
  souEu: boolean;
}) {
  const [estadoSenha, acaoSenha] = useActionState(redefinirSenha, INICIAL);
  const [trocandoSenha, setTrocandoSenha] = useState(false);
  const [novaSenha, setNovaSenha] = useState("");

  return (
    <li className="cartao p-4" style={{ opacity: usuario.ativo ? 1 : 0.62 }}>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex min-w-0 items-center gap-3">
          <span
            className="grid size-10 shrink-0 place-items-center rounded-full text-sm font-bold"
            style={{ background: "var(--accent-soft)", color: "var(--accent)" }}
          >
            {usuario.nome.slice(0, 2).toUpperCase()}
          </span>
          <div className="min-w-0">
            <p className="flex flex-wrap items-center gap-2 font-semibold">
              {identificacao(usuario.posto, usuario.nome)}
              {souEu && (
                <span className="etiqueta" style={{ background: "var(--accent-soft)", color: "var(--accent)" }}>
                  você
                </span>
              )}
              {!usuario.ativo && (
                <span className="etiqueta" data-situacao="neutro">
                  desativado
                </span>
              )}
            </p>
            <p className="truncate text-xs text-muted">
              <span className="font-mono">{usuario.username}</span>
              {" · "}
              {usuario.total_documentos} documento(s)
              {" · "}
              {usuario.last_login_at
                ? `último acesso ${formatarDataHora(usuario.last_login_at)}`
                : "nunca acessou"}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <form action={alterarPerfil}>
            <input type="hidden" name="id" value={usuario.id} />
            <select
              name="role"
              defaultValue={usuario.role}
              disabled={souEu}
              onChange={(e) => e.currentTarget.form?.requestSubmit()}
              aria-label={`Perfil de ${usuario.nome}`}
              className="campo py-1.5 text-xs"
              title={souEu ? "Você não pode alterar o próprio perfil" : undefined}
            >
              {PERFIS.map((perfil) => (
                <option key={perfil} value={perfil}>
                  {ROTULO_PERFIL[perfil]}
                </option>
              ))}
            </select>
          </form>

          <button
            type="button"
            onClick={() => {
              setTrocandoSenha((v) => !v);
              if (!trocandoSenha) setNovaSenha(gerarSenha());
            }}
            className="btn btn-neutro px-3 py-1.5 text-xs"
          >
            Redefinir senha
          </button>

          {!souEu && (
            <form action={alternarAtivo}>
              <input type="hidden" name="id" value={usuario.id} />
              <button
                type="submit"
                className={`btn px-3 py-1.5 text-xs ${usuario.ativo ? "btn-perigo" : "btn-neutro"}`}
              >
                {usuario.ativo ? "Desativar" : "Reativar"}
              </button>
            </form>
          )}
        </div>
      </div>

      {trocandoSenha && (
        <form
          action={acaoSenha}
          className="mt-4 space-y-3 border-t pt-4"
          style={{ borderColor: "var(--border)" }}
        >
          <input type="hidden" name="id" value={usuario.id} />
          {estadoSenha.erro && <Aviso tom="erro">{estadoSenha.erro}</Aviso>}
          {estadoSenha.ok && <Aviso tom="sucesso">{estadoSenha.ok}</Aviso>}

          <div className="flex flex-wrap items-end gap-2">
            <div className="min-w-48 flex-1">
              <label className="rotulo" htmlFor={`senha-${usuario.id}`}>
                Nova senha provisória
              </label>
              <input
                id={`senha-${usuario.id}`}
                name="senha"
                className="campo font-mono"
                required
                minLength={8}
                value={novaSenha}
                onChange={(e) => setNovaSenha(e.target.value)}
              />
            </div>
            <button
              type="button"
              onClick={() => setNovaSenha(gerarSenha())}
              className="btn btn-neutro"
            >
              Gerar
            </button>
            <BotaoSubmit carregando="Salvando…">Confirmar</BotaoSubmit>
          </div>
          <p className="ajuda">
            Isso desconecta {usuario.nome} de todas as máquinas onde estiver logado.
          </p>
        </form>
      )}
    </li>
  );
}
