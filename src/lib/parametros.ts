import type { Filtros } from "./consultas";

export type ParametrosBusca = Record<string, string | string[] | undefined>;

/** Query string aceita valores repetidos (?tipo=GT&tipo=NF); aqui só o primeiro vale. */
export function um(valor: string | string[] | undefined, padrao = ""): string {
  if (Array.isArray(valor)) return valor[0] ?? padrao;
  return valor ?? padrao;
}

export interface ValoresFiltro {
  busca: string;
  tipo: string;
  situacao: string;
  de: string;
  ate: string;
}

const DATA = /^\d{4}-\d{2}-\d{2}$/;

export function lerFiltros(sp: ParametrosBusca): ValoresFiltro {
  const de = um(sp.de);
  const ate = um(sp.ate);
  return {
    busca: um(sp.busca).slice(0, 80),
    tipo: um(sp.tipo, "todos"),
    situacao: um(sp.situacao, "todas"),
    de: DATA.test(de) ? de : "",
    ate: DATA.test(ate) ? ate : "",
  };
}

export function paraConsulta(
  valores: ValoresFiltro,
  escopo: Filtros["escopo"],
  sp: ParametrosBusca,
): Filtros {
  const pagina = Number(um(sp.pagina, "1"));
  return {
    ...valores,
    escopo,
    pagina: Number.isFinite(pagina) && pagina > 0 ? Math.floor(pagina) : 1,
  };
}

/** Só os filtros preenchidos, para montar os links de paginação. */
export function parametrosAtivos(valores: ValoresFiltro): Record<string, string> {
  const ativos: Record<string, string> = {};
  if (valores.busca) ativos.busca = valores.busca;
  if (valores.tipo !== "todos") ativos.tipo = valores.tipo;
  if (valores.situacao !== "todas") ativos.situacao = valores.situacao;
  if (valores.de) ativos.de = valores.de;
  if (valores.ate) ativos.ate = valores.ate;
  return ativos;
}
