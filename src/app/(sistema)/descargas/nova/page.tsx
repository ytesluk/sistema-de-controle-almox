import type { Metadata } from "next";
import Link from "next/link";
import { exigirPerfil } from "@/lib/auth";
import { TIPO_DESCARGA } from "@/lib/types";
import { FormDocumento } from "@/components/FormDocumento";

export const metadata: Metadata = { title: "Registrar descarga" };

export default async function PaginaNovaDescarga() {
  await exigirPerfil("admin", "operador");

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <header>
        <Link href="/descargas" className="link-sutil text-sm">
          ← Descargas
        </Link>
        <h1 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
          Registrar descarga de material
        </h1>
        <p className="mt-1 text-sm text-muted">
          A descarga fica na área própria dela, separada de GT, NF, GF e NS.
        </p>
      </header>

      <FormDocumento tipoFixo={TIPO_DESCARGA} cancelarHref="/descargas" />
    </div>
  );
}
