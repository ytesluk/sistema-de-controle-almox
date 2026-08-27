import fs from "node:fs/promises";
import { usuarioAtual } from "@/lib/auth";
import { buscarAnexo } from "@/lib/consultas";
import { caminhoAnexo } from "@/lib/db";

export const dynamic = "force-dynamic";

/**
 * Os arquivos ficam fora de /public de propósito: a foto de um documento só
 * é entregue a quem tem sessão válida. Servir direto do disco público deixaria
 * qualquer pessoa com o link ver o anexo.
 */
export async function GET(
  requisicao: Request,
  contexto: { params: Promise<{ id: string }> },
) {
  const usuario = await usuarioAtual();
  if (!usuario) {
    return new Response("Não autorizado", { status: 401 });
  }

  const { id } = await contexto.params;
  const anexo = buscarAnexo(Number(id));
  if (!anexo) {
    return new Response("Anexo não encontrado", { status: 404 });
  }

  const caminho = caminhoAnexo(anexo.arquivo);

  let conteudo: Buffer;
  try {
    conteudo = await fs.readFile(caminho);
  } catch {
    return new Response("Arquivo indisponível no servidor", { status: 410 });
  }

  const baixar = new URL(requisicao.url).searchParams.get("baixar") === "1";
  const nomeSeguro = anexo.nome_original.replace(/["\r\n]/g, "");

  return new Response(new Uint8Array(conteudo), {
    headers: {
      "Content-Type": anexo.mime,
      "Content-Length": String(conteudo.byteLength),
      "Content-Disposition": `${baixar ? "attachment" : "inline"}; filename="${nomeSeguro}"`,
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
