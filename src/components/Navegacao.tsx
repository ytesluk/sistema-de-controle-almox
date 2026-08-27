"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Marca } from "./Marca";
import { BotaoTema } from "./BotaoTema";
import { ROTULO_PERFIL, type Usuario } from "@/lib/types";
import { identificacao } from "@/lib/formato";
import { sair } from "@/actions/auth";

interface Item {
  href: string;
  rotulo: string;
  curto: string;
  icone: React.ReactNode;
  somenteAdmin?: boolean;
}

const traco = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};

const ITENS: Item[] = [
  {
    href: "/",
    rotulo: "Início",
    curto: "Início",
    icone: (
      <svg viewBox="0 0 24 24" {...traco}>
        <path d="M3 10.5 12 3l9 7.5" />
        <path d="M5.5 9.5V20h13V9.5" />
        <path d="M9.5 20v-5.5h5V20" />
      </svg>
    ),
  },
  {
    href: "/documentos",
    rotulo: "Documentos",
    curto: "Docs",
    icone: (
      <svg viewBox="0 0 24 24" {...traco}>
        <path d="M6 3h7l5 5v13H6z" />
        <path d="M13 3v5h5" />
        <path d="M9 13h6M9 17h4" />
      </svg>
    ),
  },
  {
    href: "/descargas",
    rotulo: "Descargas",
    curto: "Descargas",
    icone: (
      <svg viewBox="0 0 24 24" {...traco}>
        <path d="M3 7h11v9H3z" />
        <path d="M14 10h4l3 3v3h-7z" />
        <circle cx="7" cy="18.5" r="1.8" />
        <circle cx="17.5" cy="18.5" r="1.8" />
      </svg>
    ),
  },
  {
    href: "/usuarios",
    rotulo: "Usuários",
    curto: "Usuários",
    somenteAdmin: true,
    icone: (
      <svg viewBox="0 0 24 24" {...traco}>
        <circle cx="9.5" cy="8.5" r="3.2" />
        <path d="M3.5 20c0-3.3 2.7-5.5 6-5.5s6 2.2 6 5.5" />
        <path d="M16.5 6.4a3 3 0 0 1 0 5.9M18 14.9c2 .7 3.4 2.5 3.4 5.1" />
      </svg>
    ),
  },
];

function ativo(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function BarraLateral({ usuario }: { usuario: Usuario }) {
  const pathname = usePathname();
  const itens = ITENS.filter((i) => !i.somenteAdmin || usuario.role === "admin");

  return (
    <aside
      className="hidden w-64 shrink-0 flex-col border-r bg-surface lg:sticky lg:top-0 lg:flex lg:h-dvh"
      style={{ borderColor: "var(--border)" }}
    >
      <div className="flex items-center justify-between px-5 py-5">
        <Link href="/" aria-label="Página inicial">
          <Marca />
        </Link>
        <BotaoTema />
      </div>

      <nav className="flex flex-1 flex-col gap-1 px-3">
        {itens.map((item) => {
          const selecionado = ativo(pathname, item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={selecionado ? "page" : undefined}
              className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition"
              style={
                selecionado
                  ? { background: "var(--accent-soft)", color: "var(--accent)" }
                  : { color: "var(--muted)" }
              }
            >
              <span className="size-5">{item.icone}</span>
              {item.rotulo}
            </Link>
          );
        })}

        <Link
          href="/documentos/novo"
          className="btn btn-principal mt-4 w-full"
        >
          <svg viewBox="0 0 24 24" className="size-4.5" {...traco}>
            <path d="M12 5v14M5 12h14" />
          </svg>
          Cadastrar documento
        </Link>
      </nav>

      <CartaoUsuario usuario={usuario} />
    </aside>
  );
}

function CartaoUsuario({ usuario }: { usuario: Usuario }) {
  return (
    <div className="border-t p-3" style={{ borderColor: "var(--border)" }}>
      <Link
        href="/conta"
        className="flex items-center gap-3 rounded-lg px-2 py-2 transition hover:bg-surface-2"
      >
        <span
          className="grid size-9 shrink-0 place-items-center rounded-full text-[13px] font-bold"
          style={{ background: "var(--accent-soft)", color: "var(--accent)" }}
        >
          {usuario.nome.slice(0, 2).toUpperCase()}
        </span>
        <span className="min-w-0 flex-1 leading-tight">
          <span className="block truncate text-sm font-semibold">
            {identificacao(usuario.posto, usuario.nome)}
          </span>
          <span className="block truncate text-xs text-muted">
            {ROTULO_PERFIL[usuario.role]}
          </span>
        </span>
      </Link>
      <form action={sair}>
        <button
          type="submit"
          className="mt-1 flex w-full items-center gap-3 rounded-lg px-2 py-2 text-sm font-medium text-muted transition hover:bg-surface-2 hover:text-texto"
        >
          <span className="grid size-9 place-items-center">
            <svg viewBox="0 0 24 24" className="size-5" {...traco}>
              <path d="M15 17v2.5a1.5 1.5 0 0 1-1.5 1.5h-8A1.5 1.5 0 0 1 4 19.5v-15A1.5 1.5 0 0 1 5.5 3h8A1.5 1.5 0 0 1 15 4.5V7" />
              <path d="M10 12h11m0 0-3.2-3.2M21 12l-3.2 3.2" />
            </svg>
          </span>
          Sair
        </button>
      </form>
    </div>
  );
}

export function CabecalhoMovel({ usuario }: { usuario: Usuario }) {
  return (
    <header
      className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b bg-surface/85 px-4 py-3 backdrop-blur lg:hidden"
      style={{ borderColor: "var(--border)" }}
    >
      <Link href="/" aria-label="Página inicial">
        <Marca />
      </Link>
      <div className="flex items-center gap-2">
        <BotaoTema />
        <Link
          href="/conta"
          aria-label="Minha conta"
          className="grid size-9 place-items-center rounded-full text-[13px] font-bold"
          style={{ background: "var(--accent-soft)", color: "var(--accent)" }}
        >
          {usuario.nome.slice(0, 2).toUpperCase()}
        </Link>
      </div>
    </header>
  );
}

export function BarraInferior({ usuario }: { usuario: Usuario }) {
  const pathname = usePathname();
  const itens = ITENS.filter((i) => !i.somenteAdmin || usuario.role === "admin");

  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-30 grid border-t bg-surface/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden"
      style={{
        borderColor: "var(--border)",
        gridTemplateColumns: `repeat(${itens.length + 1}, minmax(0, 1fr))`,
      }}
    >
      {itens.map((item) => {
        const selecionado = ativo(pathname, item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={selecionado ? "page" : undefined}
            className="flex flex-col items-center gap-1 py-2.5 text-[11px] font-medium transition"
            style={{ color: selecionado ? "var(--accent)" : "var(--muted)" }}
          >
            <span className="size-5.5">{item.icone}</span>
            {item.curto}
          </Link>
        );
      })}
      <Link
        href="/documentos/novo"
        className="flex flex-col items-center gap-1 py-2.5 text-[11px] font-semibold"
        style={{ color: "var(--accent)" }}
      >
        <span
          className="grid size-5.5 place-items-center rounded-full"
          style={{ background: "var(--accent)", color: "var(--accent-fg)" }}
        >
          <svg viewBox="0 0 24 24" className="size-4" {...traco} strokeWidth={2.5}>
            <path d="M12 5v14M5 12h14" />
          </svg>
        </span>
        Novo
      </Link>
    </nav>
  );
}
