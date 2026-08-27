import type { Metadata } from "next";
import { exigirUsuario } from "@/lib/auth";
import { formatarDataHora, identificacao } from "@/lib/formato";
import { DESCRICAO_PERFIL, ROTULO_PERFIL } from "@/lib/types";
import { FormTrocarSenha } from "@/components/FormTrocarSenha";
import { sair } from "@/actions/auth";

export const metadata: Metadata = { title: "Minha conta" };

export default async function PaginaConta() {
  const usuario = await exigirUsuario();

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <header>
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Minha conta</h1>
        <p className="mt-1 text-sm text-muted">
          Seus dados de acesso ao sistema.
        </p>
      </header>

      <section className="cartao p-5">
        <div className="flex items-center gap-4">
          <span
            className="grid size-14 shrink-0 place-items-center rounded-full text-lg font-bold"
            style={{ background: "var(--accent-soft)", color: "var(--accent)" }}
          >
            {usuario.nome.slice(0, 2).toUpperCase()}
          </span>
          <div className="min-w-0">
            <p className="text-lg font-bold tracking-tight">
              {identificacao(usuario.posto, usuario.nome)}
            </p>
            <p className="truncate text-sm text-muted">
              <span className="font-mono">{usuario.username}</span> ·{" "}
              {ROTULO_PERFIL[usuario.role]}
            </p>
          </div>
        </div>

        <p className="mt-4 border-t pt-4 text-xs leading-relaxed text-muted" style={{ borderColor: "var(--border)" }}>
          {DESCRICAO_PERFIL[usuario.role]}
          {usuario.last_login_at && (
            <> Último acesso em {formatarDataHora(usuario.last_login_at)}.</>
          )}
        </p>
      </section>

      <section className="cartao p-5">
        <h2 className="mb-4 text-sm font-semibold">Alterar minha senha</h2>
        <FormTrocarSenha />
      </section>

      <section className="cartao p-5">
        <h2 className="text-sm font-semibold">Sair do sistema</h2>
        <p className="mt-1 mb-4 text-xs leading-relaxed text-muted">
          Sempre saia ao terminar de usar um computador compartilhado da seção.
        </p>
        <form action={sair}>
          <button type="submit" className="btn btn-neutro">
            Sair desta máquina
          </button>
        </form>
      </section>
    </div>
  );
}
