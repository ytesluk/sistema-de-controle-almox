import "server-only";
import { db } from "./db";
import {
  TIPO_DESCARGA,
  type Anexo,
  type Documento,
  type DocumentoComAutor,
  type Situacao,
  type Usuario,
} from "./types";

export const POR_PAGINA = 25;

export interface Filtros {
  busca?: string;
  tipo?: string;
  situacao?: string;
  de?: string;
  ate?: string;
  pagina?: number;
  /** "descargas" mostra só as descargas; "documentos" esconde as descargas. */
  escopo: "documentos" | "descargas" | "tudo";
}

interface ClausulaMontada {
  where: string;
  parametros: Record<string, string>;
}

function montarWhere(filtros: Filtros): ClausulaMontada {
  const condicoes: string[] = [];
  const parametros: Record<string, string> = {};

  if (filtros.escopo === "descargas") {
    condicoes.push(`d.tipo = @tipoDescarga`);
    parametros.tipoDescarga = TIPO_DESCARGA;
  } else if (filtros.escopo === "documentos") {
    condicoes.push(`d.tipo <> @tipoDescarga`);
    parametros.tipoDescarga = TIPO_DESCARGA;
  }

  if (filtros.tipo && filtros.tipo !== "todos") {
    condicoes.push(`d.tipo = @tipo`);
    parametros.tipo = filtros.tipo;
  }

  if (filtros.situacao && filtros.situacao !== "todas") {
    condicoes.push(`d.situacao = @situacao`);
    parametros.situacao = filtros.situacao;
  }

  if (filtros.de) {
    condicoes.push(`d.data_documento >= @de`);
    parametros.de = filtros.de;
  }

  if (filtros.ate) {
    condicoes.push(`d.data_documento <= @ate`);
    parametros.ate = filtros.ate;
  }

  const busca = filtros.busca?.trim();
  if (busca) {
    condicoes.push(`(
      d.numero LIKE @busca COLLATE NOCASE OR
      d.ns_numero LIKE @busca COLLATE NOCASE OR
      d.om_origem LIKE @busca COLLATE NOCASE OR
      d.om_destino LIKE @busca COLLATE NOCASE OR
      d.observacoes LIKE @busca COLLATE NOCASE
    )`);
    parametros.busca = `%${busca}%`;
  }

  return {
    where: condicoes.length ? `WHERE ${condicoes.join(" AND ")}` : "",
    parametros,
  };
}

export function listarDocumentos(filtros: Filtros) {
  const { where, parametros } = montarWhere(filtros);
  const pagina = Math.max(1, filtros.pagina ?? 1);

  const { total } = db
    .prepare(`SELECT COUNT(*) AS total FROM documentos d ${where}`)
    .get(parametros) as { total: number };

  const linhas = db
    .prepare(
      `SELECT d.*,
              u.nome  AS autor_nome,
              u.posto AS autor_posto,
              (SELECT COUNT(*) FROM anexos a WHERE a.documento_id = d.id) AS total_anexos
         FROM documentos d
         LEFT JOIN users u ON u.id = d.criado_por
         ${where}
        ORDER BY COALESCE(d.data_documento, date(d.created_at)) DESC, d.id DESC
        LIMIT @limite OFFSET @offset`,
    )
    .all({
      ...parametros,
      limite: POR_PAGINA,
      offset: (pagina - 1) * POR_PAGINA,
    }) as DocumentoComAutor[];

  return {
    linhas,
    total,
    pagina,
    paginas: Math.max(1, Math.ceil(total / POR_PAGINA)),
  };
}

export function buscarDocumento(id: number): DocumentoComAutor | null {
  const linha = db
    .prepare(
      `SELECT d.*,
              u.nome  AS autor_nome,
              u.posto AS autor_posto,
              (SELECT COUNT(*) FROM anexos a WHERE a.documento_id = d.id) AS total_anexos
         FROM documentos d
         LEFT JOIN users u ON u.id = d.criado_por
        WHERE d.id = ?`,
    )
    .get(id) as DocumentoComAutor | undefined;
  return linha ?? null;
}

export function anexosDe(documentoId: number): Anexo[] {
  return db
    .prepare(`SELECT * FROM anexos WHERE documento_id = ? ORDER BY id ASC`)
    .all(documentoId) as Anexo[];
}

export function buscarAnexo(id: number): Anexo | null {
  const linha = db.prepare(`SELECT * FROM anexos WHERE id = ?`).get(id) as
    | Anexo
    | undefined;
  return linha ?? null;
}

export interface Estatisticas {
  total: number;
  pendentes: number;
  lancados: number;
  descargas: number;
  comAnexo: number;
  recentes: DocumentoComAutor[];
}

export function estatisticas(): Estatisticas {
  const contar = (sql: string, ...args: unknown[]) =>
    (db.prepare(sql).get(...args) as { total: number }).total;

  // Lançados primeiro, pendentes no fim — como a seção pediu. A busca é feita
  // em duas partes de propósito: com um LIMIT único sobre a lista ordenada, os
  // pendentes cairiam fora do corte sempre que houvesse muitos lançados.
  const recentesPorSituacao = (situacao: Situacao, limite: number) =>
    db
      .prepare(
        `SELECT d.*, u.nome AS autor_nome, u.posto AS autor_posto,
                (SELECT COUNT(*) FROM anexos a WHERE a.documento_id = d.id) AS total_anexos
           FROM documentos d
           LEFT JOIN users u ON u.id = d.criado_por
          WHERE d.situacao = ?
          ORDER BY d.created_at DESC, d.id DESC
          LIMIT ?`,
      )
      .all(situacao, limite) as DocumentoComAutor[];

  const recentes = [
    ...recentesPorSituacao("lancado", 6),
    ...recentesPorSituacao("pendente", 6),
  ];

  return {
    total: contar(`SELECT COUNT(*) AS total FROM documentos`),
    pendentes: contar(
      `SELECT COUNT(*) AS total FROM documentos WHERE situacao = 'pendente'`,
    ),
    lancados: contar(
      `SELECT COUNT(*) AS total FROM documentos WHERE situacao = 'lancado'`,
    ),
    descargas: contar(
      `SELECT COUNT(*) AS total FROM documentos WHERE tipo = ?`,
      TIPO_DESCARGA,
    ),
    comAnexo: contar(`SELECT COUNT(DISTINCT documento_id) AS total FROM anexos`),
    recentes,
  };
}

export function listarUsuarios(): (Usuario & { total_documentos: number })[] {
  return db
    .prepare(
      `SELECT u.id, u.username, u.nome, u.posto, u.role, u.ativo,
              u.created_at, u.last_login_at,
              (SELECT COUNT(*) FROM documentos d WHERE d.criado_por = u.id)
                AS total_documentos
         FROM users u
        ORDER BY u.ativo DESC, u.nome COLLATE NOCASE ASC`,
    )
    .all() as (Usuario & { total_documentos: number })[];
}

export interface LinhaAuditoria {
  id: number;
  acao: string;
  detalhe: string;
  documento_id: number | null;
  created_at: string;
  autor_nome: string | null;
  autor_posto: string | null;
}

export function atividadeRecente(limite = 12): LinhaAuditoria[] {
  return db
    .prepare(
      `SELECT a.id, a.acao, a.detalhe, a.documento_id, a.created_at,
              u.nome AS autor_nome, u.posto AS autor_posto
         FROM auditoria a
         LEFT JOIN users u ON u.id = a.user_id
        WHERE a.acao <> 'login'
        ORDER BY a.created_at DESC, a.id DESC
        LIMIT ?`,
    )
    .all(limite) as LinhaAuditoria[];
}

export type { Documento, Situacao };
