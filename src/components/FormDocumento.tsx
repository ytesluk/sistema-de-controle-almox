"use client";

import Link from "next/link";
import { useActionState, useEffect, useRef, useState } from "react";
import { salvarDocumento } from "@/actions/documentos";
import type { EstadoForm } from "@/actions/auth";
import {
  ROTULO_SITUACAO,
  ROTULO_TIPO,
  SITUACOES,
  TIPO_DESCARGA,
  TIPOS_COM_NS,
  TIPOS_DOCUMENTO,
  type Documento,
  type TipoDocumento,
} from "@/lib/types";
import { formatarTamanho } from "@/lib/formato";
import { BotaoSubmit } from "./BotaoSubmit";
import { Aviso } from "./Aviso";

const INICIAL: EstadoForm = {};
const MAX_ARQUIVOS = 12;

interface Props {
  documento?: Documento | null;
  /** Fixa o tipo (usado na tela de descargas, que não oferece escolha). */
  tipoFixo?: TipoDocumento;
  cancelarHref: string;
}

export function FormDocumento({ documento, tipoFixo, cancelarHref }: Props) {
  const [estado, acao] = useActionState(salvarDocumento, INICIAL);
  const [tipo, setTipo] = useState<TipoDocumento>(
    tipoFixo ?? documento?.tipo ?? "GT",
  );
  const [arquivos, setArquivos] = useState<File[]>([]);
  const inputArquivos = useRef<HTMLInputElement>(null);

  /**
   * Depois que a Server Action termina, o React 19 reseta o formulário. Usar
   * os valores devolvidos por ela como defaultValue faz o reset repor o que a
   * pessoa tinha digitado, em vez de esvaziar tudo.
   */
  const valor = (chave: string, padrao: string) => estado.valores?.[chave] ?? padrao;

  // O reset também limpa o input de arquivo, mas a lista continua no estado:
  // devolve os arquivos ao input para que continuem indo no próximo envio.
  useEffect(() => {
    const entrada = inputArquivos.current;
    if (!entrada || arquivos.length === 0 || entrada.files?.length) return;
    const transferencia = new DataTransfer();
    arquivos.forEach((arquivo) => transferencia.items.add(arquivo));
    entrada.files = transferencia.files;
  });

  const aceitaNs = (TIPOS_COM_NS as readonly string[]).includes(tipo);
  const editando = Boolean(documento);
  const ehDescarga = tipo === TIPO_DESCARGA;

  /**
   * O input de arquivo nativo substitui a seleção anterior a cada escolha.
   * Guardamos a lista acumulada e reescrevemos input.files para que o envio
   * leve tudo — inclusive depois de remover um item da lista.
   */
  function sincronizar(lista: File[]) {
    const transferencia = new DataTransfer();
    lista.forEach((arquivo) => transferencia.items.add(arquivo));
    if (inputArquivos.current) inputArquivos.current.files = transferencia.files;
    setArquivos(lista);
  }

  function aoEscolher(evento: React.ChangeEvent<HTMLInputElement>) {
    const novos = Array.from(evento.target.files ?? []);
    sincronizar([...arquivos, ...novos].slice(0, MAX_ARQUIVOS));
  }

  return (
    <form action={acao} className="space-y-6">
      {documento && <input type="hidden" name="id" value={documento.id} />}
      {tipoFixo && <input type="hidden" name="tipo" value={tipoFixo} />}

      {estado.erro && <Aviso tom="erro">{estado.erro}</Aviso>}

      {estado.duplicado && (
        <label className="flex cursor-pointer items-start gap-3 rounded-lg border p-3.5 text-sm"
          style={{
            borderColor: "color-mix(in srgb, var(--pendente) 40%, transparent)",
            background: "var(--pendente-soft)",
          }}
        >
          <input
            type="checkbox"
            name="confirmar_duplicado"
            value="1"
            className="mt-0.5 size-4 shrink-0 accent-current"
            style={{ accentColor: "var(--pendente)" }}
          />
          <span style={{ color: "var(--pendente)" }}>
            <strong className="font-semibold">Cadastrar mesmo assim.</strong>{" "}
            Marque se este é realmente outro documento que por acaso tem o mesmo
            número (por exemplo, de outro ano).
          </span>
        </label>
      )}

      <section className="cartao space-y-4 p-5">
        <h2 className="text-sm font-semibold">
          {ehDescarga ? "Dados da descarga" : "Identificação do documento"}
        </h2>

        <div className="grid gap-4 sm:grid-cols-2">
          {!tipoFixo && (
            <div>
              <label className="rotulo" htmlFor="tipo">
                Tipo <Obrigatorio />
              </label>
              <select
                id="tipo"
                name="tipo"
                className="campo"
                value={tipo}
                onChange={(e) => setTipo(e.target.value as TipoDocumento)}
              >
                {TIPOS_DOCUMENTO.map((t) => (
                  <option key={t} value={t}>
                    {t} — {ROTULO_TIPO[t]}
                  </option>
                ))}
                <option value={TIPO_DESCARGA}>
                  {ROTULO_TIPO[TIPO_DESCARGA]}
                </option>
              </select>
            </div>
          )}

          <div>
            <label className="rotulo" htmlFor="numero">
              Número {ehDescarga ? "da descarga" : `da ${tipo}`} <Obrigatorio />
            </label>
            <input
              id="numero"
              name="numero"
              className="campo"
              required
              maxLength={40}
              inputMode="numeric"
              defaultValue={valor("numero", documento?.numero ?? "")}
              placeholder={ehDescarga ? "ex.: 015/2026" : "ex.: 1242"}
            />
          </div>

          <div>
            <label className="rotulo" htmlFor="data_documento">
              Data do documento
            </label>
            <input
              id="data_documento"
              name="data_documento"
              type="date"
              className="campo"
              defaultValue={valor("data_documento", documento?.data_documento ?? "")}
            />
          </div>

          <div>
            <label className="rotulo" htmlFor="situacao">
              Situação <Obrigatorio />
            </label>
            <select
              id="situacao"
              name="situacao"
              className="campo"
              defaultValue={valor("situacao", documento?.situacao ?? "pendente")}
            >
              {SITUACOES.map((s) => (
                <option key={s} value={s}>
                  {ROTULO_SITUACAO[s]}
                </option>
              ))}
            </select>
          </div>

          {aceitaNs && (
            <>
              <div>
                <label className="rotulo" htmlFor="ns_numero">
                  Número da NS que acompanha
                </label>
                <input
                  id="ns_numero"
                  name="ns_numero"
                  className="campo"
                  maxLength={40}
                  inputMode="numeric"
                  defaultValue={valor("ns_numero", documento?.ns_numero ?? "")}
                  placeholder="ex.: 2244"
                />
                <p className="ajuda">
                  Toda {tipo} vem acompanhada de uma NS. Deixe em branco se ainda
                  não tiver o número.
                </p>
              </div>

              <div>
                <label className="rotulo" htmlFor="ns_data">
                  Data da NS
                </label>
                <input
                  id="ns_data"
                  name="ns_data"
                  type="date"
                  className="campo"
                  defaultValue={valor("ns_data", documento?.ns_data ?? "")}
                />
                <p className="ajuda">
                  Quase sempre é diferente da data do documento.
                </p>
              </div>
            </>
          )}
        </div>
      </section>

      <section className="cartao space-y-4 p-5">
        <h2 className="text-sm font-semibold">Origem e destino</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="rotulo" htmlFor="om_origem">
              OM de origem
            </label>
            <input
              id="om_origem"
              name="om_origem"
              className="campo"
              maxLength={120}
              defaultValue={valor("om_origem", documento?.om_origem ?? "")}
              placeholder="De onde veio o material"
            />
          </div>
          <div>
            <label className="rotulo" htmlFor="om_destino">
              OM de destino
            </label>
            <input
              id="om_destino"
              name="om_destino"
              className="campo"
              maxLength={120}
              defaultValue={valor("om_destino", documento?.om_destino ?? "")}
              placeholder="Para onde foi o material"
            />
          </div>
        </div>

        <div>
          <label className="rotulo" htmlFor="observacoes">
            Observações
          </label>
          <textarea
            id="observacoes"
            name="observacoes"
            className="campo min-h-24 resize-y"
            maxLength={2000}
            defaultValue={valor("observacoes", documento?.observacoes ?? "")}
            placeholder="Material, quantidade, pendências, o que precisar registrar."
          />
        </div>
      </section>

      <section className="cartao space-y-4 p-5">
        <div>
          <h2 className="text-sm font-semibold">Foto do documento</h2>
          <p className="ajuda">
            Fotografe ou anexe o PDF. Aceita JPG, PNG, WEBP e PDF, até 15 MB por
            arquivo e {MAX_ARQUIVOS} arquivos por documento.
          </p>
        </div>

        <input
          ref={inputArquivos}
          id="anexos"
          name="anexos"
          type="file"
          multiple
          accept="image/jpeg,image/png,image/webp,image/heic,application/pdf"
          onChange={aoEscolher}
          className="sr-only"
        />

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => inputArquivos.current?.click()}
            className="btn btn-neutro"
          >
            <svg viewBox="0 0 24 24" className="size-4.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 16V4m0 0L7.5 8.5M12 4l4.5 4.5" />
              <path d="M4 15v3.5A1.5 1.5 0 0 0 5.5 20h13a1.5 1.5 0 0 0 1.5-1.5V15" />
            </svg>
            Escolher arquivos
          </button>
          {arquivos.length > 0 && (
            <button
              type="button"
              onClick={() => sincronizar([])}
              className="btn btn-neutro"
            >
              Limpar seleção
            </button>
          )}
        </div>

        {arquivos.length > 0 && (
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {arquivos.map((arquivo, indice) => (
              <PreviaArquivo
                key={`${arquivo.name}-${indice}`}
                arquivo={arquivo}
                aoRemover={() =>
                  sincronizar(arquivos.filter((_, i) => i !== indice))
                }
              />
            ))}
          </ul>
        )}
      </section>

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <Link href={cancelarHref} className="btn btn-neutro">
          Cancelar
        </Link>
        <BotaoSubmit>
          {editando ? "Salvar alterações" : "Cadastrar documento"}
        </BotaoSubmit>
      </div>
    </form>
  );
}

function Obrigatorio() {
  return (
    <span style={{ color: "var(--perigo)" }} aria-hidden>
      *
    </span>
  );
}

function PreviaArquivo({
  arquivo,
  aoRemover,
}: {
  arquivo: File;
  aoRemover: () => void;
}) {
  const ehImagem = arquivo.type.startsWith("image/");
  // Criado uma vez, na inicializacao: o componente so existe depois que a
  // pessoa escolhe o arquivo, entao nunca roda no servidor.
  const [url] = useState<string | null>(() =>
    ehImagem ? URL.createObjectURL(arquivo) : null,
  );

  useEffect(() => {
    if (!url) return;
    return () => URL.revokeObjectURL(url);
  }, [url]);

  return (
    <li className="group relative overflow-hidden rounded-lg border" style={{ borderColor: "var(--border-strong)" }}>
      <div
        className="grid aspect-4/3 place-items-center"
        style={{ background: "var(--surface-2)" }}
      >
        {ehImagem && url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={url}
            alt={arquivo.name}
            className="size-full object-cover"
          />
        ) : (
          <svg viewBox="0 0 24 24" className="size-8 text-muted" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M6 3h7l5 5v13H6z" />
            <path d="M13 3v5h5" />
          </svg>
        )}
      </div>

      <div className="px-2 py-1.5">
        <p className="truncate text-[11px] font-medium">{arquivo.name}</p>
        <p className="text-[11px] text-muted">{formatarTamanho(arquivo.size)}</p>
      </div>

      <button
        type="button"
        onClick={aoRemover}
        aria-label={`Remover ${arquivo.name}`}
        className="absolute top-1.5 right-1.5 grid size-6 place-items-center rounded-full text-white opacity-90 transition hover:opacity-100"
        style={{ background: "#00000099" }}
      >
        <svg viewBox="0 0 24 24" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
          <path d="M6 6l12 12M18 6 6 18" />
        </svg>
      </button>
    </li>
  );
}
