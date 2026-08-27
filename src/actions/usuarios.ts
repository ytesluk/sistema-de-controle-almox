"use server";

import { revalidatePath } from "next/cache";
import { db, registrarAuditoria } from "@/lib/db";
import { exigirPerfil, gerarHashSenha } from "@/lib/auth";
import { PERFIS, type Perfil } from "@/lib/types";
import type { EstadoForm } from "./auth";

const MIN_SENHA = 8;

function texto(dados: FormData, chave: string): string {
  return String(dados.get(chave) ?? "").trim();
}

export async function criarUsuario(
  _anterior: EstadoForm,
  dados: FormData,
): Promise<EstadoForm> {
  const admin = await exigirPerfil("admin");

  const nome = texto(dados, "nome");
  const posto = texto(dados, "posto");
  const username = texto(dados, "username").toLowerCase();
  const senha = String(dados.get("senha") ?? "");
  const role = texto(dados, "role") as Perfil;

  if (!nome) return { erro: "Informe o nome de guerra." };
  if (!/^[a-z0-9._-]{3,32}$/.test(username)) {
    return {
      erro: "Usuário deve ter de 3 a 32 caracteres: letras, números, ponto, hífen ou _.",
    };
  }
  if (senha.length < MIN_SENHA) {
    return { erro: `A senha provisória precisa ter no mínimo ${MIN_SENHA} caracteres.` };
  }
  if (!(PERFIS as readonly string[]).includes(role)) {
    return { erro: "Selecione o perfil de acesso." };
  }

  const jaExiste = db
    .prepare(`SELECT id FROM users WHERE username = ? COLLATE NOCASE`)
    .get(username);
  if (jaExiste) return { erro: `O usuário "${username}" já existe.` };

  db.prepare(
    `INSERT INTO users (username, nome, posto, password_hash, role)
     VALUES (?, ?, ?, ?, ?)`,
  ).run(username, nome, posto, gerarHashSenha(senha), role);

  registrarAuditoria(
    admin.id,
    "criou_usuario",
    null,
    `${posto} ${nome} (${username}) como ${role}`,
  );
  revalidatePath("/usuarios");

  return {
    ok: `Acesso criado para ${posto} ${nome}. Passe o usuário "${username}" e a senha provisória, e peça para trocar a senha no primeiro acesso.`,
  };
}

export async function redefinirSenha(
  _anterior: EstadoForm,
  dados: FormData,
): Promise<EstadoForm> {
  const admin = await exigirPerfil("admin");

  const id = Number(texto(dados, "id"));
  const senha = String(dados.get("senha") ?? "");

  if (senha.length < MIN_SENHA) {
    return { erro: `A nova senha precisa ter no mínimo ${MIN_SENHA} caracteres.` };
  }

  const alvo = db.prepare(`SELECT username FROM users WHERE id = ?`).get(id) as
    | { username: string }
    | undefined;
  if (!alvo) return { erro: "Usuário não encontrado." };

  db.prepare(`UPDATE users SET password_hash = ? WHERE id = ?`).run(
    gerarHashSenha(senha),
    id,
  );
  // Derruba as sessões abertas dessa pessoa em qualquer máquina.
  db.prepare(`DELETE FROM sessions WHERE user_id = ?`).run(id);

  registrarAuditoria(admin.id, "redefiniu_senha", null, `Usuário ${alvo.username}`);
  revalidatePath("/usuarios");

  return { ok: `Senha de "${alvo.username}" redefinida.` };
}

export async function alterarPerfil(dados: FormData) {
  const admin = await exigirPerfil("admin");

  const id = Number(dados.get("id"));
  const role = String(dados.get("role") ?? "") as Perfil;
  if (!(PERFIS as readonly string[]).includes(role)) return;
  if (id === admin.id) return; // ninguém rebaixa a si mesmo e fica sem admin

  db.prepare(`UPDATE users SET role = ? WHERE id = ?`).run(role, id);
  registrarAuditoria(admin.id, "alterou_perfil", null, `Usuário #${id} para ${role}`);
  revalidatePath("/usuarios");
}

export async function alternarAtivo(dados: FormData) {
  const admin = await exigirPerfil("admin");

  const id = Number(dados.get("id"));
  if (id === admin.id) return; // não dá para desativar a própria conta

  const alvo = db.prepare(`SELECT username, ativo FROM users WHERE id = ?`).get(id) as
    | { username: string; ativo: number }
    | undefined;
  if (!alvo) return;

  const novoEstado = alvo.ativo ? 0 : 1;
  db.prepare(`UPDATE users SET ativo = ? WHERE id = ?`).run(novoEstado, id);
  if (!novoEstado) db.prepare(`DELETE FROM sessions WHERE user_id = ?`).run(id);

  registrarAuditoria(
    admin.id,
    novoEstado ? "reativou_usuario" : "desativou_usuario",
    null,
    alvo.username,
  );
  revalidatePath("/usuarios");
}
