import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { db } from "./db";
import type { Perfil, Usuario } from "./types";

const COOKIE_SESSAO = "almox_sessao";
const DURACAO_SESSAO_MS = 12 * 60 * 60 * 1000; // 12 h — um expediente

/**
 * Cookie `secure` só é enviado por HTTPS. Na rede do quartel o acesso é
 * http://192.168.x.x, então o padrão é desligado; nos deploys em nuvem
 * defina ALMOX_COOKIE_SECURE=true.
 */
const COOKIE_SEGURO = process.env.ALMOX_COOKIE_SECURE === "true";

// ---------------------------------------------------------------- senhas

export function gerarHashSenha(senha: string): string {
  const sal = randomBytes(16);
  const derivada = scryptSync(senha, sal, 64);
  return `scrypt$${sal.toString("hex")}$${derivada.toString("hex")}`;
}

export function conferirSenha(senha: string, armazenado: string): boolean {
  const [algoritmo, salHex, chaveHex] = armazenado.split("$");
  if (algoritmo !== "scrypt" || !salHex || !chaveHex) return false;
  const esperada = Buffer.from(chaveHex, "hex");
  const derivada = scryptSync(senha, Buffer.from(salHex, "hex"), esperada.length);
  return timingSafeEqual(derivada, esperada);
}

// ------------------------------------------------- proteção contra força bruta

const tentativas = new Map<string, { contagem: number; ate: number }>();
const MAX_TENTATIVAS = 6;
const BLOQUEIO_MS = 5 * 60 * 1000;

export function bloqueado(username: string): number {
  const registro = tentativas.get(username.toLowerCase());
  if (!registro || registro.contagem < MAX_TENTATIVAS) return 0;
  const restante = registro.ate - Date.now();
  if (restante <= 0) {
    tentativas.delete(username.toLowerCase());
    return 0;
  }
  return Math.ceil(restante / 1000);
}

export function registrarFalha(username: string) {
  const chave = username.toLowerCase();
  const registro = tentativas.get(chave) ?? { contagem: 0, ate: 0 };
  registro.contagem += 1;
  registro.ate = Date.now() + BLOQUEIO_MS;
  tentativas.set(chave, registro);
}

export function limparFalhas(username: string) {
  tentativas.delete(username.toLowerCase());
}

// ---------------------------------------------------------------- sessões

export async function criarSessao(userId: number) {
  const token = randomBytes(32).toString("hex");
  const expiraEm = new Date(Date.now() + DURACAO_SESSAO_MS);

  db.prepare(`DELETE FROM sessions WHERE expires_at < datetime('now')`).run();
  db.prepare(
    `INSERT INTO sessions (token, user_id, expires_at) VALUES (?, ?, ?)`,
  ).run(token, userId, expiraEm.toISOString());
  db.prepare(`UPDATE users SET last_login_at = datetime('now') WHERE id = ?`).run(
    userId,
  );

  const jar = await cookies();
  jar.set(COOKIE_SESSAO, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: COOKIE_SEGURO,
    path: "/",
    expires: expiraEm,
  });
}

export async function encerrarSessao() {
  const jar = await cookies();
  const token = jar.get(COOKIE_SESSAO)?.value;
  if (token) db.prepare(`DELETE FROM sessions WHERE token = ?`).run(token);
  jar.delete(COOKIE_SESSAO);
}

/** Usuário da requisição atual, ou null. Memoizado por requisição. */
export const usuarioAtual = cache(async (): Promise<Usuario | null> => {
  const jar = await cookies();
  const token = jar.get(COOKIE_SESSAO)?.value;
  if (!token) return null;

  const linha = db
    .prepare(
      `SELECT u.id, u.username, u.nome, u.posto, u.role, u.ativo, u.created_at, u.last_login_at
         FROM sessions s
         JOIN users u ON u.id = s.user_id
        WHERE s.token = ?
          AND s.expires_at > datetime('now')
          AND u.ativo = 1`,
    )
    .get(token) as Usuario | undefined;

  return linha ?? null;
});

export async function exigirUsuario(): Promise<Usuario> {
  const usuario = await usuarioAtual();
  if (!usuario) redirect("/login");
  return usuario;
}

export async function exigirPerfil(...perfis: Perfil[]): Promise<Usuario> {
  const usuario = await exigirUsuario();
  if (!perfis.includes(usuario.role)) redirect("/");
  return usuario;
}

export function podeEditar(usuario: Usuario): boolean {
  return usuario.role === "admin" || usuario.role === "operador";
}

export function podeExcluir(usuario: Usuario): boolean {
  return usuario.role === "admin";
}
