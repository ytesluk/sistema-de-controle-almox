import type { Metadata } from "next";
import Link from "next/link";
import { exigirPerfil } from "@/lib/auth";
import { FormDocumento } from "@/components/FormDocumento";

export const metadata: Metadata = { title: "Cadastrar documento" };

export default async function PaginaNovoDocumento() {
  await exigirPerfil("admin", "operador");

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <header>
        <Link href="/documentos" className="link-sutil text-sm">
          ← Documentos
        </Link>
        <h1 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
          Cadastrar documento
        </h1>
        <p className="mt-1 text-sm text-muted">
          Assim que você salvar, o registro aparece para toda a seção.
        </p>
      </header>

      <FormDocumento cancelarHref="/documentos" />
    </div>
  );
}
