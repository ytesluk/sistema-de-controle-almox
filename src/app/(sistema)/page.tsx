import Link from "next/link";
import { exigirUsuario } from "@/lib/auth";
import { atividadeRecente, estatisticas } from "@/lib/consultas";
import { formatarDataHora, identificacao } from "@/lib/formato";
import { ListaDocumentos } from "@/components/ListaDocumentos";

function CartaoNumero({
  rotulo,
  valor,
  cor,
  href,
}: {
  rotulo: string;
  valor: number;
  cor: string;
  href: string;
}) {
  return (
    <Link href={href} className="cartao block p-4 transition hover:border-accent">
      <div className="text-[11px] font-semibold tracking-wider text-muted uppercase">
        {rotulo}
      </div>
      <div
        className="mt-1.5 text-3xl font-bold tracking-tight tabular-nums"
        style={{ color: cor }}
      >
        {valor}
      </div>
    </Link>
  );
}

const ROTULO_ACAO: Record<string, string> = {
  cadastrou: "cadastrou",
  editou: "editou",
  excluiu: "excluiu",
  anexou: "anexou",
  removeu_anexo: "removeu anexo de",
  mudou_situacao: "atualizou",
  criou_usuario: "criou o acesso de",
  redefiniu_senha: "redefiniu a senha de",
  desativou_usuario: "desativou",
  reativou_usuario: "reativou",
  alterou_perfil: "alterou o perfil de",
  senha_alterada: "alterou a própria senha",
  configuracao_inicial: "configurou o sistema",
};

export default async function PaginaInicial() {
  const usuario = await exigirUsuario();
  const dados = estatisticas();
  const atividade = atividadeRecente(8);

  return (
    <div className="space-y-7">
      <header>
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
          Olá, {identificacao(usuario.posto, usuario.nome)}
        </h1>
        <p className="mt-1 text-sm text-muted">
          Situação atual do controle documental da seção.
        </p>
      </header>

      <section className="grid grid-cols-2 gap-3 lg:grid-cols-3">
        <CartaoNumero
          rotulo="Total no sistema"
          valor={dados.total}
          cor="var(--text)"
          href="/documentos?situacao=todas"
        />
        <CartaoNumero
          rotulo="Pendentes"
          valor={dados.pendentes}
          cor="var(--pendente)"
          href="/documentos?situacao=pendente"
        />
        <CartaoNumero
          rotulo="Descargas"
          valor={dados.descargas}
          cor="var(--accent)"
          href="/descargas"
        />
      </section>

      <section>
        <div className="sobre-foto mb-3 flex items-baseline justify-between gap-3">
          <h2 className="text-lg font-bold tracking-tight">
            Cadastrados recentemente
          </h2>
          <Link href="/documentos" className="link-sutil text-sm">
            ver todos
          </Link>
        </div>
        <ListaDocumentos
          documentos={dados.recentes}
          vazio="Nada cadastrado ainda. Comece pelo botão “Cadastrar documento”."
        />
      </section>

      {atividade.length > 0 && (
        <section className="cartao p-5">
          <h2 className="text-sm font-semibold">Últimas movimentações</h2>
          <ul className="mt-4 space-y-3">
            {atividade.map((linha) => (
              <li key={linha.id} className="flex gap-3 text-sm">
                <span
                  aria-hidden
                  className="mt-1.5 size-1.5 shrink-0 rounded-full"
                  style={{ background: "var(--accent)" }}
                />
                <span className="min-w-0 flex-1">
                  <span className="font-medium">
                    {identificacao(linha.autor_posto, linha.autor_nome)}
                  </span>{" "}
                  <span className="text-muted">
                    {ROTULO_ACAO[linha.acao] ?? linha.acao}
                  </span>{" "}
                  {linha.documento_id ? (
                    <Link
                      href={`/documentos/${linha.documento_id}`}
                      className="font-medium hover:underline"
                    >
                      {linha.detalhe}
                    </Link>
                  ) : (
                    <span className="font-medium">{linha.detalhe}</span>
                  )}
                </span>
                <span className="shrink-0 text-xs whitespace-nowrap text-muted tabular-nums">
                  {formatarDataHora(linha.created_at)}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
