import type { Metadata } from "next";
import { exigirPerfil } from "@/lib/auth";
import { listarUsuarios } from "@/lib/consultas";
import { PainelUsuarios } from "@/components/PainelUsuarios";

export const metadata: Metadata = { title: "Usuários" };

export default async function PaginaUsuarios() {
  const admin = await exigirPerfil("admin");
  const usuarios = listarUsuarios();

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
          Usuários da seção
        </h1>
        <p className="mt-1 text-sm text-muted">
          Só quem tem acesso criado aqui consegue entrar no sistema. Ao sair da
          seção, desative o militar em vez de excluir — assim o histórico do que
          ele cadastrou continua íntegro.
        </p>
      </header>

      <PainelUsuarios usuarios={usuarios} meuId={admin.id} />
    </div>
  );
}
