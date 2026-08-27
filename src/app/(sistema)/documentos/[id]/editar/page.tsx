import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { exigirPerfil } from "@/lib/auth";
import { buscarDocumento } from "@/lib/consultas";
import { TIPO_DESCARGA } from "@/lib/types";
import { FormDocumento } from "@/components/FormDocumento";

export const metadata: Metadata = { title: "Editar documento" };

export default async function PaginaEditarDocumento({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await exigirPerfil("admin", "operador");

  const { id } = await params;
  const documento = buscarDocumento(Number(id));
  if (!documento) notFound();

  const ehDescarga = documento.tipo === TIPO_DESCARGA;

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <header>
        <Link href={`/documentos/${documento.id}`} className="link-sutil text-sm">
          ← {ehDescarga ? "Descarga" : documento.tipo} {documento.numero}
        </Link>
        <h1 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
          Editar {ehDescarga ? "descarga" : documento.tipo}
        </h1>
        <p className="mt-1 text-sm text-muted">
          Os arquivos que você escolher aqui são adicionados aos que já existem.
        </p>
      </header>

      <FormDocumento
        documento={documento}
        tipoFixo={ehDescarga ? TIPO_DESCARGA : undefined}
        cancelarHref={`/documentos/${documento.id}`}
      />
    </div>
  );
}
