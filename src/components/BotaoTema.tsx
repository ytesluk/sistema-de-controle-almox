"use client";

/**
 * O ícone certo é escolhido por CSS (classes .so-tema-*), não por estado do
 * React: no servidor não dá para saber a preferência do visitante, e guardar
 * isso em estado causaria diferença de hidratação ou um piscar de ícone.
 */
export function BotaoTema() {
  function alternar() {
    const raiz = document.documentElement;
    const atual =
      raiz.dataset.tema ??
      (window.matchMedia("(prefers-color-scheme: dark)").matches
        ? "escuro"
        : "claro");
    const proximo = atual === "escuro" ? "claro" : "escuro";

    raiz.dataset.tema = proximo;
    try {
      localStorage.setItem("almox-tema", proximo);
    } catch {
      // Navegador com armazenamento bloqueado: o tema vale só nesta aba.
    }
  }

  return (
    <button
      type="button"
      onClick={alternar}
      aria-label="Alternar entre tema claro e escuro"
      title="Alternar tema"
      className="grid size-9 place-items-center rounded-lg border text-muted transition hover:bg-surface-2 hover:text-texto"
      style={{ borderColor: "var(--border-strong)" }}
    >
      <svg
        viewBox="0 0 24 24"
        className="so-tema-claro size-4.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden
      >
        <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z" />
      </svg>
      <svg
        viewBox="0 0 24 24"
        className="so-tema-escuro size-4.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        aria-hidden
      >
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2m0 16v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M2 12h2m16 0h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
      </svg>
    </button>
  );
}
