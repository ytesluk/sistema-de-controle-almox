import type { Metadata } from "next";
import Link from "next/link";
import { listarDocumentos } from "@/lib/consultas";
import {
  lerFiltros,
  paraConsulta,
  parametrosAtivos,
  type ParametrosBusca,
} from "@/lib/parametros";
import { FiltrosDocumentos } from "@/components/FiltrosDocumentos";
import { ListaDocumentos } from "@/components/ListaDocumentos";
import { Paginacao } from "@/components/Paginacao";

export const metadata: Metadata = { title: "Descargas de material" };

export default async function PaginaDescargas({
  searchParams,
}: {
  searchParams: Promise<ParametrosBusca>;
}) {
  const sp = await searchParams;
  const valores = lerFiltros(sp);
  const resultado = listarDocumentos(paraConsulta(valores, "descargas", sp));

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Descargas de material
          </h1>
          <p className="mt-1 text-sm text-muted">
            Área exclusiva das descargas, separada dos demais documentos.
          </p>
        </div>
        <Link href="/descargas/nova" className="btn btn-principal hidden lg:inline-flex">
          Registrar descarga
        </Link>
      </header>

      <FiltrosDocumentos acao="/descargas" valores={valores} mostrarTipo={false} />

      <ListaDocumentos
        documentos={resultado.linhas}
        mostrarTipo={false}
        mostrarNs={false}
        vazio="Nenhuma descarga registrada com esses filtros."
      />

      <Paginacao
        base="/descargas"
        parametros={parametrosAtivos(valores)}
        pagina={resultado.pagina}
        paginas={resultado.paginas}
        total={resultado.total}
      />

      <Link href="/descargas/nova" className="btn btn-principal w-full lg:hidden">
        Registrar descarga
      </Link>
    </div>
  );
}
