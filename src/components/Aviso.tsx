interface Props {
  tom: "erro" | "sucesso" | "info";
  children: React.ReactNode;
}

const ESTILO: Record<Props["tom"], React.CSSProperties> = {
  erro: {
    color: "var(--perigo)",
    background: "var(--perigo-soft)",
    borderColor: "color-mix(in srgb, var(--perigo) 30%, transparent)",
  },
  sucesso: {
    color: "var(--lancado)",
    background: "var(--lancado-soft)",
    borderColor: "color-mix(in srgb, var(--lancado) 30%, transparent)",
  },
  info: {
    color: "var(--accent)",
    background: "var(--accent-soft)",
    borderColor: "color-mix(in srgb, var(--accent) 30%, transparent)",
  },
};

export function Aviso({ tom, children }: Props) {
  return (
    <p
      role={tom === "erro" ? "alert" : "status"}
      className="rounded-lg border px-3.5 py-3 text-sm font-medium"
      style={ESTILO[tom]}
    >
      {children}
    </p>
  );
}
