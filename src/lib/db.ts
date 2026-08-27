import "server-only";
import Database from "better-sqlite3";
import fs from "node:fs";
import path from "node:path";

/**
 * Onde os dados vivem. Em produção na rede do quartel, aponte ALMOX_DATA_DIR
 * para uma pasta fora do projeto (ex.: D:\almox-dados) para o backup ser simples:
 * basta copiar essa pasta inteira.
 */
export const DATA_DIR = path.resolve(
  /* turbopackIgnore: true */
  process.env.ALMOX_DATA_DIR || path.join(process.cwd(), "data"),
);
export const UPLOAD_DIR = path.join(DATA_DIR, "uploads");
const DB_FILE = path.join(DATA_DIR, "almox.db");

const SCHEMA = `
CREATE TABLE IF NOT EXISTS users (
  id                   INTEGER PRIMARY KEY AUTOINCREMENT,
  username             TEXT NOT NULL UNIQUE COLLATE NOCASE,
  nome                 TEXT NOT NULL,
  posto                TEXT NOT NULL DEFAULT '',
  password_hash        TEXT NOT NULL,
  role                 TEXT NOT NULL DEFAULT 'operador',
  ativo                INTEGER NOT NULL DEFAULT 1,
  created_at           TEXT NOT NULL DEFAULT (datetime('now')),
  last_login_at        TEXT
);

CREATE TABLE IF NOT EXISTS sessions (
  token      TEXT PRIMARY KEY,
  user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  expires_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions(user_id);

CREATE TABLE IF NOT EXISTS documentos (
  id             INTEGER PRIMARY KEY AUTOINCREMENT,
  tipo           TEXT NOT NULL,
  numero         TEXT NOT NULL,
  ns_numero      TEXT,
  ns_data        TEXT,
  data_documento TEXT,
  om_origem      TEXT,
  om_destino     TEXT,
  situacao       TEXT NOT NULL DEFAULT 'pendente',
  observacoes    TEXT,
  criado_por     INTEGER REFERENCES users(id) ON DELETE SET NULL,
  created_at     TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at     TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_doc_tipo      ON documentos(tipo);
CREATE INDEX IF NOT EXISTS idx_doc_situacao  ON documentos(situacao);
CREATE INDEX IF NOT EXISTS idx_doc_numero    ON documentos(numero);
CREATE INDEX IF NOT EXISTS idx_doc_ns        ON documentos(ns_numero);
CREATE INDEX IF NOT EXISTS idx_doc_criado    ON documentos(created_at DESC);

CREATE TABLE IF NOT EXISTS anexos (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  documento_id  INTEGER NOT NULL REFERENCES documentos(id) ON DELETE CASCADE,
  arquivo       TEXT NOT NULL,
  nome_original TEXT NOT NULL,
  mime          TEXT NOT NULL,
  tamanho       INTEGER NOT NULL,
  enviado_por   INTEGER REFERENCES users(id) ON DELETE SET NULL,
  created_at    TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_anexos_doc ON anexos(documento_id);

CREATE TABLE IF NOT EXISTS auditoria (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id      INTEGER REFERENCES users(id) ON DELETE SET NULL,
  acao         TEXT NOT NULL,
  documento_id INTEGER,
  detalhe      TEXT,
  created_at   TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_auditoria_data ON auditoria(created_at DESC);

-- Migração: as situações "conferido" e "arquivado" foram unificadas em
-- "lancado". Roda a cada início e é inofensiva depois da primeira vez.
UPDATE documentos SET situacao = 'lancado'
 WHERE situacao IN ('conferido', 'arquivado');
`;

/**
 * O SQLite não tem ADD COLUMN IF NOT EXISTS, então conferimos antes. Bancos
 * criados antes desta coluna existir continuam funcionando sem intervenção.
 */
function migrarColunas(conexao: Database.Database) {
  const colunas = conexao
    .prepare(`PRAGMA table_info(documentos)`)
    .all() as { name: string }[];

  if (!colunas.some((coluna) => coluna.name === "ns_data")) {
    conexao.exec(`ALTER TABLE documentos ADD COLUMN ns_data TEXT`);
  }
}

function abrirBanco(): Database.Database {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
  const conexao = new Database(DB_FILE);
  conexao.pragma("journal_mode = WAL");
  conexao.pragma("foreign_keys = ON");
  conexao.exec(SCHEMA);
  migrarColunas(conexao);
  return conexao;
}

// O hot reload do Next recria os módulos a cada alteração; sem este cache
// global cada recompilação abriria uma conexão nova e vazaria file handles.
const cacheGlobal = globalThis as unknown as { __almoxDb?: Database.Database };
export const db = (cacheGlobal.__almoxDb ??= abrirBanco());

/**
 * Caminho em disco de um anexo. Centralizado por dois motivos: basename()
 * corta qualquer "../" que tenha entrado no nome gravado, e o comentario
 * turbopackIgnore evita que o tracer inclua o projeto inteiro no bundle.
 */
export function caminhoAnexo(nomeArquivo: string): string {
  return path.join(/* turbopackIgnore: true */ UPLOAD_DIR, path.basename(nomeArquivo));
}

export function registrarAuditoria(
  userId: number | null,
  acao: string,
  documentoId: number | null,
  detalhe: string,
) {
  db.prepare(
    `INSERT INTO auditoria (user_id, acao, documento_id, detalhe) VALUES (?, ?, ?, ?)`,
  ).run(userId, acao, documentoId, detalhe);
}

/** True enquanto nenhum usuário existir — libera a tela de primeira configuração. */
export function bancoVazio(): boolean {
  const linha = db.prepare(`SELECT COUNT(*) AS total FROM users`).get() as {
    total: number;
  };
  return linha.total === 0;
}
