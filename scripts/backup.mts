/**
 * Cópia de segurança do Controle Almox 11 CT.
 *
 *   npm run backup -- "D:\Backups"
 *
 * Copiar o arquivo do banco à mão é arriscado: o SQLite grava em modo WAL e
 * uma cópia feita com o sistema em uso pode sair pela metade. Aqui usamos a
 * função de backup do próprio SQLite, que produz um arquivo íntegro mesmo
 * com gente cadastrando documento no mesmo instante.
 */
import Database from "better-sqlite3";
import fs from "node:fs";
import path from "node:path";

const raiz = path.resolve(import.meta.dirname, "..");

/** Lê ALMOX_DATA_DIR do .env.local sem depender de biblioteca externa. */
function pastaDeDados(): string {
  const envPath = path.join(raiz, ".env.local");
  if (fs.existsSync(envPath)) {
    for (const linha of fs.readFileSync(envPath, "utf8").split(/\r?\n/)) {
      const m = linha.match(/^\s*ALMOX_DATA_DIR\s*=\s*(.+?)\s*$/);
      if (m && m[1]) return path.resolve(m[1]);
    }
  }
  return path.join(raiz, "data");
}

function carimbo(): string {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}_${p(d.getHours())}h${p(d.getMinutes())}`;
}

function tamanho(bytes: number): string {
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

const destinoBase = process.argv[2];
if (!destinoBase) {
  console.error("Informe onde salvar. Exemplo:");
  console.error('  npm run backup -- "D:\\Backups"');
  process.exit(1);
}

const dados = pastaDeDados();
const bancoOrigem = path.join(dados, "almox.db");
const uploadsOrigem = path.join(dados, "uploads");

if (!fs.existsSync(bancoOrigem)) {
  console.error(`Nao encontrei o banco em ${bancoOrigem}`);
  console.error("Confira o ALMOX_DATA_DIR no arquivo .env.local.");
  process.exit(1);
}

const destino = path.join(path.resolve(destinoBase), `almox-backup_${carimbo()}`);
fs.mkdirSync(path.join(destino, "uploads"), { recursive: true });

// --- banco ------------------------------------------------------------------

const db = new Database(bancoOrigem, { readonly: true });
await db.backup(path.join(destino, "almox.db"));
const totais = {
  documentos: (db.prepare(`SELECT COUNT(*) AS t FROM documentos`).get() as { t: number }).t,
  anexos: (db.prepare(`SELECT COUNT(*) AS t FROM anexos`).get() as { t: number }).t,
  usuarios: (db.prepare(`SELECT COUNT(*) AS t FROM users`).get() as { t: number }).t,
};
db.close();

// --- fotos e PDFs -----------------------------------------------------------

let arquivos = 0;
let bytes = 0;
if (fs.existsSync(uploadsOrigem)) {
  for (const nome of fs.readdirSync(uploadsOrigem)) {
    const origem = path.join(uploadsOrigem, nome);
    if (!fs.statSync(origem).isFile()) continue;
    fs.copyFileSync(origem, path.join(destino, "uploads", nome));
    arquivos += 1;
    bytes += fs.statSync(origem).size;
  }
}

// Um anexo sem arquivo em disco viraria documento sem foto na restauração.
const faltando = totais.anexos - arquivos;

console.log(`
Backup concluido.

  destino    : ${destino}
  documentos : ${totais.documentos}
  usuarios   : ${totais.usuarios}
  anexos     : ${arquivos} arquivo(s), ${tamanho(bytes)}
${faltando > 0 ? `\n  ATENCAO: ${faltando} anexo(s) estao no banco mas nao tem arquivo em disco.\n` : ""}
Para restaurar: pare o sistema e copie estes dois itens de volta
para ${dados}, substituindo os que estiverem la.
`);
