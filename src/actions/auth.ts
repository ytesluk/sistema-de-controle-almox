"use server";

import { redirect } from "next/navigation";
import { db, bancoVazio, registrarAuditoria } from "@/lib/db";
import {
  bloqueado,
  conferirSenha,
  criarSessao,
  encerrarSessao,
  exigirUsuario,
  gerarHashSenha,
  limparFalhas,
  registrarFalha,
} from "@/lib/auth";

export interface EstadoForm {
  erro?: string;
  ok?: string;
  /** Marcado quando o número já existe: o formulário oferece confirmar mesmo assim. */
  duplicado?: boolean;
  /**
   * O React 19 reseta o formulário depois que a Server Action termina, o que
   * apagaria tudo que a pessoa digitou quando a validação falha. Devolvendo os
   * valores aqui, o formulário os usa como defaultValue e nada se perde.
   */
  valores?: Record<string, string>;
}

const MIN_SENHA = 8;

export async function entrar(
  _anterior: EstadoForm,
  dados: FormData,
): Promise<EstadoForm> {
  const username = String(dados.get("username") ?? "").trim();
  const senha = String(dados.get("senha") ?? "");

  if (!username || !senha) {
    return { erro: "Informe usuário e senha." };
  }

  const segundos = bloqueado(username);
  if (segundos > 0) {
    const minutos = Math.ceil(segundos / 60);
    return {
      erro: `Muitas tentativas erradas. Tente novamente em ${minutos} minuto(s).`,
    };
  }

  const usuario = db
    .prepare(
      `SELECT id, password_hash, ativo FROM users WHERE username = ? COLLATE NOCASE`,
    )
    .get(username) as
    | { id: number; password_hash: string; ativo: number }
    | undefined;

  // Mensagem única para usuário inexistente e senha errada: não entrega
  // a quem estiver tentando adivinhar quais logins existem.
  if (!usuario || !conferirSenha(senha, usuario.password_hash)) {
    registrarFalha(username);
    return { erro: "Usuário ou senha incorretos." };
  }

  if (!usuario.ativo) {
    return { erro: "Este acesso foi desativado. Procure o administrador." };
  }

  limparFalhas(username);
  await criarSessao(usuario.id);
  registrarAuditoria(usuario.id, "login", null, `Entrou no sistema`);
  redirect("/");
}

export async function sair() {
  await encerrarSessao();
  redirect("/login");
}

/** Só funciona enquanto não existir nenhum usuário: cria o primeiro admin. */
export async function configurarPrimeiroAdmin(
  _anterior: EstadoForm,
  dados: FormData,
): Promise<EstadoForm> {
  if (!bancoVazio()) {
    return { erro: "O sistema já foi configurado." };
  }

  const nome = String(dados.get("nome") ?? "").trim();
  const posto = String(dados.get("posto") ?? "").trim();
  const username = String(dados.get("username") ?? "")
    .trim()
    .toLowerCase();
  const senha = String(dados.get("senha") ?? "");
  const confirmacao = String(dados.get("confirmacao") ?? "");

  if (!nome) return { erro: "Informe o nome de guerra." };
  if (!/^[a-z0-9._-]{3,32}$/.test(username)) {
    return {
      erro: "Usuário deve ter de 3 a 32 caracteres: letras, números, ponto, hífen ou _.",
    };
  }
  if (senha.length < MIN_SENHA) {
    return { erro: `A senha precisa ter no mínimo ${MIN_SENHA} caracteres.` };
  }
  if (senha !== confirmacao) return { erro: "As senhas não conferem." };

  const info = db
    .prepare(
      `INSERT INTO users (username, nome, posto, password_hash, role)
       VALUES (?, ?, ?, ?, 'admin')`,
    )
    .run(username, nome, posto, gerarHashSenha(senha));

  registrarAuditoria(
    Number(info.lastInsertRowid),
    "configuracao_inicial",
    null,
    `Administrador inicial criado: ${username}`,
  );

  await criarSessao(Number(info.lastInsertRowid));
  redirect("/");
}

export async function alterarPropriaSenha(
  _anterior: EstadoForm,
  dados: FormData,
): Promise<EstadoForm> {
  const usuario = await exigirUsuario();

  const atual = String(dados.get("atual") ?? "");
  const nova = String(dados.get("nova") ?? "");
  const confirmacao = String(dados.get("confirmacao") ?? "");

  const linha = db
    .prepare(`SELECT password_hash FROM users WHERE id = ?`)
    .get(usuario.id) as { password_hash: string };

  if (!conferirSenha(atual, linha.password_hash)) {
    return { erro: "A senha atual está incorreta." };
  }
  if (nova.length < MIN_SENHA) {
    return { erro: `A nova senha precisa ter no mínimo ${MIN_SENHA} caracteres.` };
  }
  if (nova !== confirmacao) return { erro: "A confirmação não confere." };

  db.prepare(`UPDATE users SET password_hash = ? WHERE id = ?`).run(
    gerarHashSenha(nova),
    usuario.id,
  );
  // Desloga as outras máquinas onde a senha antiga ainda valia.
  db.prepare(`DELETE FROM sessions WHERE user_id = ?`).run(usuario.id);
  await criarSessao(usuario.id);

  registrarAuditoria(usuario.id, "senha_alterada", null, "Alterou a própria senha");
  return { ok: "Senha alterada com sucesso." };
}
