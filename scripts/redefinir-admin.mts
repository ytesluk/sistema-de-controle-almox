/**
 * Socorro para quando a senha do administrador se perde.
 *
 *   npm run redefinir-admin                        lista quem tem acesso
 *   npm run redefinir-admin -- tesluk NovaSenha1   troca a senha
 *   npm run redefinir-admin -- tesluk NovaSenha1 --promover   e vira admin
 *
 * Sem isto, perder a senha do admin travaria a seção: ninguém mais
 * conseguiria cadastrar acesso para militar novo.
 *
 * Só funciona para quem já tem acesso ao computador e à pasta do sistema —
 * quem chega até aqui já poderia abrir o arquivo do banco de qualquer jeito.
 * Rode com o sistema parado.
 */
import Database from "better-sqlite3";
import { randomBytes, scryptSync } from "node:crypto";
import fs from "node:fs";
import path from "node:path";

const raiz = path.resolve(import.meta.dirname, "..");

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

/** Mesmo formato de src/lib/auth.ts — mantenha os dois em sincronia. */
function gerarHashSenha(senha: string): string {
  const sal = randomBytes(16);
  return `scrypt$${sal.toString("hex")}$${scryptSync(senha, sal, 64).toString("hex")}`;
}

const bancoPath = path.join(pastaDeDados(), "almox.db");
if (!fs.existsSync(bancoPath)) {
  console.error(`Nao encontrei o banco em ${bancoPath}`);
  process.exit(1);
}

const db = new Database(bancoPath);

interface Linha {
  id: number;
  username: string;
  nome: string;
  posto: string;
  role: string;
  ativo: number;
}

const [username, novaSenha] = process.argv.slice(2);
const promover = process.argv.includes("--promover");

if (!username) {
  const usuarios = db
    .prepare(`SELECT id, username, nome, posto, role, ativo FROM users ORDER BY role, nome`)
    .all() as Linha[];

  console.log("\nAcessos cadastrados neste sistema:\n");
  for (const u of usuarios) {
    const marca = u.ativo ? " " : "x";
    console.log(
      `  [${marca}] ${u.username.padEnd(16)} ${(u.posto + " " + u.nome).padEnd(22)} ${u.role}`,
    );
  }
  console.log("\n  ([x] = acesso desativado)\n");
  console.log("Para trocar a senha de alguem:");
  console.log('  npm run redefinir-admin -- USUARIO "NovaSenha"');
  console.log("\nPara trocar a senha e tornar a pessoa administradora:");
  console.log('  npm run redefinir-admin -- USUARIO "NovaSenha" --promover\n');
  process.exit(0);
}

if (!novaSenha || novaSenha.length < 8) {
  console.error("Informe a nova senha, com no minimo 8 caracteres.");
  process.exit(1);
}

const alvo = db
  .prepare(`SELECT id, username, nome, posto, role, ativo FROM users WHERE username = ? COLLATE NOCASE`)
  .get(username) as Linha | undefined;

if (!alvo) {
  console.error(`Nao existe o usuario "${username}".`);
  console.error("Rode sem argumentos para ver a lista.");
  process.exit(1);
}

db.prepare(`UPDATE users SET password_hash = ?, ativo = 1 WHERE id = ?`).run(
  gerarHashSenha(novaSenha),
  alvo.id,
);

if (promover && alvo.role !== "admin") {
  db.prepare(`UPDATE users SET role = 'admin' WHERE id = ?`).run(alvo.id);
}

// Derruba sessoes abertas: a senha antiga nao pode continuar valendo.
db.prepare(`DELETE FROM sessions WHERE user_id = ?`).run(alvo.id);

db.prepare(
  `INSERT INTO auditoria (user_id, acao, documento_id, detalhe)
   VALUES (?, 'redefiniu_senha', NULL, ?)`,
).run(alvo.id, `Senha redefinida pelo utilitario de recuperacao`);

db.close();

console.log(`
Pronto.

  usuario : ${alvo.username}
  militar : ${alvo.posto} ${alvo.nome}
  perfil  : ${promover ? "admin" : alvo.role}
  ${alvo.ativo ? "" : "O acesso estava desativado e foi reativado."}

A pessoa ja pode entrar com a senha nova. Peca para ela trocar em
"Minha conta" assim que entrar.
`);
