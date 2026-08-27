import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { exigirUsuario, podeEditar, podeExcluir } from "@/lib/auth";
import { anexosDe, buscarDocumento } from "@/lib/consultas";
import { formatarData, formatarDataHora, identificacao } from "@/lib/formato";
import { ROTULO_TIPO, TIPO_DESCARGA } from "@/lib/types";
import { EtiquetaSituacao, EtiquetaTipo } from "@/components/Etiquetas";
import { GaleriaAnexos } from "@/components/GaleriaAnexos";
import {
  BotaoExcluirDocumento,
  FormAnexar,
  SeletorSituacao,
} from "@/components/AcoesDocumento";

interface Props {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const documento = buscarDocumento(Number(id));
  if (!documento) return { title: "Documento não encontrado" };
  return { title: `${documento.tipo} ${documento.numero}` };
}

function Dado({
  rotulo,
  children,
}: {
  rotulo: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <dt className="text-[11px] font-semibold tracking-wider text-muted uppercase">
        {rotulo}
      </dt>
      <dd className="mt-1 text-sm font-medium break-words">{children}</dd>
    </div>
  );
}

export default async function PaginaDocumento({ params }: Props) {
  const { id } = await params;
  const documentoId = Number(id);
  if (!Number.isInteger(documentoId)) notFound();

  const documento = buscarDocumento(documentoId);
  if (!documento) notFound();

  const usuario = await exigirUsuario();
  const anexos = anexosDe(documentoId);
  const ehDescarga = documento.tipo === TIPO_DESCARGA;
  const rotulo = ehDescarga
    ? `Descarga ${documento.numero}`
    : `${documento.tipo} ${documento.numero}`;

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <header className="space-y-4">
        <Link
          href={ehDescarga ? "/descargas" : "/documentos"}
          className="link-sutil text-sm"
        >
          ← {ehDescarga ? "Descargas" : "Documentos"}
        </Link>

        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <EtiquetaTipo tipo={documento.tipo} />
              <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
                {documento.numero}
              </h1>
              <EtiquetaSituacao situacao={documento.situacao} />
            </div>
            <p className="mt-1.5 text-sm text-muted">
              {ROTULO_TIPO[documento.tipo]}
              {documento.ns_numero && ` · acompanhada da NS ${documento.ns_numero}`}
            </p>
          </div>

          {podeEditar(usuario) && (
            <div className="flex flex-wrap gap-2">
              <Link
                href={`/documentos/${documento.id}/editar`}
                className="btn btn-neutro"
              >
                Editar
              </Link>
              {podeExcluir(usuario) && (
                <BotaoExcluirDocumento
                  id={documento.id}
                  rotulo={rotulo}
                  totalAnexos={anexos.length}
                />
              )}
            </div>
          )}
        </div>

        {podeEditar(usuario) && (
          <div className="rolagem-suave -mx-1 overflow-x-auto px-1 pb-1">
            <SeletorSituacao id={documento.id} atual={documento.situacao} />
          </div>
        )}
      </header>

      <section className="cartao p-5">
        <dl className="grid grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-3">
          <Dado rotulo="Data do documento">
            {formatarData(documento.data_documento)}
          </Dado>
          {/* Descarga não vem acompanhada de NS: os dois campos somem. */}
          {!ehDescarga && (
            <>
              <Dado rotulo="NS de acompanhamento">
                {documento.ns_numero || "—"}
              </Dado>
              <Dado rotulo="Data da NS">{formatarData(documento.ns_data)}</Dado>
            </>
          )}
          <Dado rotulo="OM de origem">{documento.om_origem || "—"}</Dado>
          <Dado rotulo="OM de destino">{documento.om_destino || "—"}</Dado>
        </dl>

        {documento.observacoes && (
          <div className="mt-5 border-t pt-5" style={{ borderColor: "var(--border)" }}>
            <dt className="text-[11px] font-semibold tracking-wider text-muted uppercase">
              Observações
            </dt>
            <dd className="mt-1.5 text-sm leading-relaxed whitespace-pre-wrap">
              {documento.observacoes}
            </dd>
          </div>
        )}
      </section>

      <section className="cartao space-y-4 p-5">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-sm font-semibold">
            Arquivos anexados
            {anexos.length > 0 && (
              <span className="ml-1.5 font-normal text-muted">({anexos.length})</span>
            )}
          </h2>
        </div>

        <GaleriaAnexos anexos={anexos} podeRemover={podeEditar(usuario)} />

        {podeEditar(usuario) && (
          <div className="border-t pt-4" style={{ borderColor: "var(--border)" }}>
            <FormAnexar documentoId={documento.id} />
          </div>
        )}
      </section>

      <footer className="sobre-foto text-xs leading-relaxed text-muted">
        Cadastrado por{" "}
        <span className="font-medium">
          {identificacao(documento.autor_posto, documento.autor_nome)}
        </span>{" "}
        em {formatarDataHora(documento.created_at)}.
        {documento.updated_at !== documento.created_at && (
          <> Última alteração em {formatarDataHora(documento.updated_at)}.</>
        )}
      </footer>
    </div>
  );
}
