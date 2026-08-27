"use server";

import fs from "node:fs/promises";
import { randomUUID } from "node:crypto";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { caminhoAnexo, db, registrarAuditoria } from "@/lib/db";
import { exigirUsuario, podeEditar, podeExcluir } from "@/lib/auth";
import {
  MIMES_PERMITIDOS,
  ROTULO_SITUACAO,
  SITUACOES,
  TAMANHO_MAX_ANEXO,
  TIPO_DESCARGA,
  TIPOS_COM_NS,
  TIPOS_DOCUMENTO,
  type Situacao,
  type TipoDocumento,
} from "@/lib/types";
import type { EstadoForm } from "./auth";

const EXTENSAO: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/heic": ".heic",
  "application/pdf": ".pdf",
};

const TODOS_TIPOS: string[] = [...TIPOS_DOCUMENTO, TIPO_DESCARGA];

function texto(dados: FormData, chave: string): string {
  return String(dados.get(chave) ?? "").trim();
}

function textoOuNulo(dados: FormData, chave: string): string | null {
  const valor = texto(dados, chave);
  return valor === "" ? null : valor;
}

/** Campos digitados, devolvidos ao formulário quando a validação falha. */
function ecoar(dados: FormData): Record<string, string> {
  const campos = [
    "tipo",
    "numero",
    "ns_numero",
    "ns_data",
    "data_documento",
    "om_origem",
    "om_destino",
    "situacao",
    "observacoes",
  ];
  return Object.fromEntries(campos.map((campo) => [campo, texto(dados, campo)]));
}

/** Grava os arquivos em disco e registra cada um na tabela de anexos. */
async function gravarAnexos(dados: FormData, documentoId: number, userId: number) {
  const arquivos = dados
    .getAll("anexos")
    .filter((item): item is File => item instanceof File && item.size > 0);

  const recusados: string[] = [];
  let salvos = 0;

  for (const arquivo of arquivos) {
    const permitido = (MIMES_PERMITIDOS as readonly string[]).includes(arquivo.type);
    if (!permitido) {
      recusados.push(`${arquivo.name} (formato não aceito)`);
      continue;
    }
    if (arquivo.size > TAMANHO_MAX_ANEXO) {
      recusados.push(`${arquivo.name} (acima de 15 MB)`);
      continue;
    }

    const nomeEmDisco = `${randomUUID()}${EXTENSAO[arquivo.type] ?? ""}`;
    const conteudo = Buffer.from(await arquivo.arrayBuffer());
    await fs.writeFile(caminhoAnexo(nomeEmDisco), conteudo);

    db.prepare(
      `INSERT INTO anexos (documento_id, arquivo, nome_original, mime, tamanho, enviado_por)
       VALUES (?, ?, ?, ?, ?, ?)`,
    ).run(
      documentoId,
      nomeEmDisco,
      arquivo.name.slice(0, 200),
      arquivo.type,
      arquivo.size,
      userId,
    );
    salvos += 1;
  }

  return { salvos, recusados };
}

export async function salvarDocumento(
  _anterior: EstadoForm,
  dados: FormData,
): Promise<EstadoForm> {
  const usuario = await exigirUsuario();
  if (!podeEditar(usuario)) {
    return { erro: "Seu perfil só permite consultar documentos." };
  }

  const eco = ecoar(dados);
  const idBruto = texto(dados, "id");
  const id = idBruto ? Number(idBruto) : null;
  const tipo = texto(dados, "tipo") as TipoDocumento;
  const numero = texto(dados, "numero");
  const situacao = texto(dados, "situacao") as Situacao;

  if (!TODOS_TIPOS.includes(tipo))
    return { erro: "Selecione o tipo do documento.", valores: eco };
  if (!numero) return { erro: "Informe o número do documento.", valores: eco };
  if (numero.length > 40)
    return { erro: "Número muito longo (máximo 40 caracteres).", valores: eco };
  if (!(SITUACOES as readonly string[]).includes(situacao)) {
    return { erro: "Selecione a situação.", valores: eco };
  }

  const DATA_ISO = /^\d{4}-\d{2}-\d{2}$/;

  const dataDocumento = textoOuNulo(dados, "data_documento");
  if (dataDocumento && !DATA_ISO.test(dataDocumento)) {
    return { erro: "Data do documento inválida.", valores: eco };
  }

  // A NS só é guardada para GT, NF e GF; nos demais tipos o campo nem aparece.
  const aceitaNs = (TIPOS_COM_NS as readonly string[]).includes(tipo);

  // A NS tem data própria, quase sempre diferente da do documento.
  const dataNs = aceitaNs ? textoOuNulo(dados, "ns_data") : null;
  if (dataNs && !DATA_ISO.test(dataNs)) {
    return { erro: "Data da NS inválida.", valores: eco };
  }

  const campos = {
    tipo,
    numero,
    ns_numero: aceitaNs ? textoOuNulo(dados, "ns_numero") : null,
    ns_data: dataNs,
    data_documento: dataDocumento,
    om_origem: textoOuNulo(dados, "om_origem"),
    om_destino: textoOuNulo(dados, "om_destino"),
    situacao,
    observacoes: textoOuNulo(dados, "observacoes"),
  };

  let documentoId: number;

  if (id) {
    const existente = db
      .prepare(`SELECT id FROM documentos WHERE id = ?`)
      .get(id) as { id: number } | undefined;
    if (!existente) return { erro: "Documento não encontrado.", valores: eco };

    db.prepare(
      `UPDATE documentos
          SET tipo = @tipo, numero = @numero, ns_numero = @ns_numero,
              ns_data = @ns_data,
              data_documento = @data_documento, om_origem = @om_origem,
              om_destino = @om_destino, situacao = @situacao,
              observacoes = @observacoes, updated_at = datetime('now')
        WHERE id = @id`,
    ).run({ ...campos, id });

    documentoId = id;
    registrarAuditoria(usuario.id, "editou", id, `${tipo} ${numero}`);
  } else {
    // Número repetido é a origem clássica da bagunça: avisa, mas deixa seguir
    // se a pessoa confirmar (o mesmo numero pode se repetir entre anos).
    const duplicado = db
      .prepare(
        `SELECT id FROM documentos WHERE tipo = ? AND numero = ? COLLATE NOCASE LIMIT 1`,
      )
      .get(tipo, numero) as { id: number } | undefined;

    if (duplicado && texto(dados, "confirmar_duplicado") !== "1") {
      return {
        duplicado: true,
        erro: `Já existe ${tipo} ${numero} cadastrado no sistema.`,
        valores: eco,
      };
    }

    const info = db
      .prepare(
        `INSERT INTO documentos
           (tipo, numero, ns_numero, ns_data, data_documento, om_origem,
            om_destino, situacao, observacoes, criado_por)
         VALUES
           (@tipo, @numero, @ns_numero, @ns_data, @data_documento, @om_origem,
            @om_destino, @situacao, @observacoes, @criado_por)`,
      )
      .run({ ...campos, criado_por: usuario.id });

    documentoId = Number(info.lastInsertRowid);
    registrarAuditoria(usuario.id, "cadastrou", documentoId, `${tipo} ${numero}`);
  }

  const { recusados } = await gravarAnexos(dados, documentoId, usuario.id);

  revalidatePath("/");
  revalidatePath("/documentos");
  revalidatePath("/descargas");
  revalidatePath(`/documentos/${documentoId}`);

  if (recusados.length > 0) {
    // O documento foi salvo; só os arquivos problemáticos ficaram de fora.
    return {
      erro: `Documento salvo, mas estes arquivos não foram anexados: ${recusados.join(", ")}.`,
    };
  }

  redirect(`/documentos/${documentoId}`);
}

export async function anexarArquivos(
  _anterior: EstadoForm,
  dados: FormData,
): Promise<EstadoForm> {
  const usuario = await exigirUsuario();
  if (!podeEditar(usuario)) {
    return { erro: "Seu perfil só permite consultar documentos." };
  }

  const documentoId = Number(texto(dados, "documento_id"));
  const documento = db
    .prepare(`SELECT id, tipo, numero FROM documentos WHERE id = ?`)
    .get(documentoId) as { id: number; tipo: string; numero: string } | undefined;
  if (!documento) return { erro: "Documento não encontrado." };

  const { salvos, recusados } = await gravarAnexos(dados, documentoId, usuario.id);
  if (salvos === 0 && recusados.length === 0) {
    return { erro: "Nenhum arquivo selecionado." };
  }

  registrarAuditoria(
    usuario.id,
    "anexou",
    documentoId,
    `${salvos} arquivo(s) em ${documento.tipo} ${documento.numero}`,
  );
  revalidatePath(`/documentos/${documentoId}`);

  if (recusados.length > 0) {
    return { erro: `Não foi possível anexar: ${recusados.join(", ")}.` };
  }
  return { ok: `${salvos} arquivo(s) anexado(s).` };
}

export async function excluirAnexo(dados: FormData) {
  const usuario = await exigirUsuario();
  if (!podeEditar(usuario)) return;

  const anexoId = Number(dados.get("anexo_id"));
  const anexo = db
    .prepare(`SELECT id, documento_id, arquivo, nome_original FROM anexos WHERE id = ?`)
    .get(anexoId) as
    | { id: number; documento_id: number; arquivo: string; nome_original: string }
    | undefined;
  if (!anexo) return;

  db.prepare(`DELETE FROM anexos WHERE id = ?`).run(anexoId);
  await fs.rm(caminhoAnexo(anexo.arquivo), { force: true });

  registrarAuditoria(usuario.id, "removeu_anexo", anexo.documento_id, anexo.nome_original);
  revalidatePath(`/documentos/${anexo.documento_id}`);
}

export async function mudarSituacao(dados: FormData) {
  const usuario = await exigirUsuario();
  if (!podeEditar(usuario)) return;

  const id = Number(dados.get("id"));
  const situacao = String(dados.get("situacao") ?? "") as Situacao;
  if (!(SITUACOES as readonly string[]).includes(situacao)) return;

  const documento = db
    .prepare(`SELECT tipo, numero FROM documentos WHERE id = ?`)
    .get(id) as { tipo: string; numero: string } | undefined;
  if (!documento) return;

  db.prepare(
    `UPDATE documentos SET situacao = ?, updated_at = datetime('now') WHERE id = ?`,
  ).run(situacao, id);

  registrarAuditoria(
    usuario.id,
    "mudou_situacao",
    id,
    `${documento.tipo} ${documento.numero} para ${ROTULO_SITUACAO[situacao]}`,
  );
  revalidatePath("/");
  revalidatePath("/documentos");
  revalidatePath("/descargas");
  revalidatePath(`/documentos/${id}`);
}

export async function excluirDocumento(dados: FormData) {
  const usuario = await exigirUsuario();
  if (!podeExcluir(usuario)) return;

  const id = Number(dados.get("id"));
  const documento = db
    .prepare(`SELECT id, tipo, numero FROM documentos WHERE id = ?`)
    .get(id) as { id: number; tipo: string; numero: string } | undefined;
  if (!documento) return;

  const anexos = db
    .prepare(`SELECT arquivo FROM anexos WHERE documento_id = ?`)
    .all(id) as { arquivo: string }[];

  db.prepare(`DELETE FROM documentos WHERE id = ?`).run(id); // anexos caem por cascade
  await Promise.all(
    anexos.map((a) => fs.rm(caminhoAnexo(a.arquivo), { force: true })),
  );

  registrarAuditoria(
    usuario.id,
    "excluiu",
    null,
    `${documento.tipo} ${documento.numero} e ${anexos.length} anexo(s)`,
  );

  revalidatePath("/");
  revalidatePath("/documentos");
  revalidatePath("/descargas");
  redirect(documento.tipo === TIPO_DESCARGA ? "/descargas" : "/documentos");
}
