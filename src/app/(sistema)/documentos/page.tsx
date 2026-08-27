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

export const metadata: Metadata = { title: "Documentos" };

export default async function PaginaDocumentos({
  searchParams,
}: {
  searchParams: Promise<ParametrosBusca>;
}) {
  const sp = await searchParams;
  const valores = lerFiltros(sp);
  const resultado = listarDocumentos(paraConsulta(valores, "documentos", sp));

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Documentos</h1>
          <p className="mt-1 text-sm text-muted">
            GT, NF, GF e NS cadastradas pela seção.
          </p>
        </div>
        <Link href="/documentos/novo" className="btn btn-principal hidden lg:inline-flex">
          Cadastrar documento
        </Link>
      </header>

      <FiltrosDocumentos acao="/documentos" valores={valores} />

      <ListaDocumentos
        documentos={resultado.linhas}
        vazio="Nenhum documento bate com esses filtros."
      />

      <Paginacao
        base="/documentos"
        parametros={parametrosAtivos(valores)}
        pagina={resultado.pagina}
        paginas={resultado.paginas}
        total={resultado.total}
      />
    </div>
  );
}
