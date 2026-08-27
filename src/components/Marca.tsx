/* eslint-disable @next/next/no-img-element */

/**
 * Brasões vêm de /public como SVG. Não usamos next/image porque ele não
 * otimiza SVG e aqui o arquivo já é vetorial e leve.
 */
interface PropsBrasao {
  className?: string;
  style?: React.CSSProperties;
}

export function Brasao({ className = "h-9 w-auto", style }: PropsBrasao) {
  return (
    <img
      src="/brasao-11ct.svg"
      alt="Brasão do 11 CT"
      className={className}
      style={style}
    />
  );
}

export function BrasaoEB({ className = "h-9 w-auto", style }: PropsBrasao) {
  return (
    <img
      src="/brasao-eb.svg"
      alt="Brasão do Exército Brasileiro"
      className={className}
      style={style}
    />
  );
}

export function Marca({ compacta = false }: { compacta?: boolean }) {
  return (
    <div className="flex items-center gap-2.5">
      <Brasao className="h-9 w-auto shrink-0" />
      {!compacta && (
        <span className="text-[15px] leading-tight font-bold tracking-tight">
          Controle Almox 11 CT
        </span>
      )}
    </div>
  );
}
