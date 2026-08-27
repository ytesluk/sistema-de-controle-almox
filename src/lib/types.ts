/**
 * A NS nunca é cadastrada sozinha: ela sempre acompanha uma GT, NF ou GF, e
 * por isso entra como um campo do documento, não como um tipo próprio.
 */
export const TIPOS_DOCUMENTO = ["GT", "NF", "GF"] as const;
export const TIPO_DESCARGA = "DESCARGA" as const;

/** "NS" continua aqui só para registros antigos ainda exibirem um rótulo. */
export type TipoDocumento =
  | (typeof TIPOS_DOCUMENTO)[number]
  | typeof TIPO_DESCARGA
  | "NS";

/** Todos os tipos cadastráveis, fora a descarga, vêm acompanhados de uma NS. */
export const TIPOS_COM_NS = TIPOS_DOCUMENTO;

export const ROTULO_TIPO: Record<TipoDocumento, string> = {
  GT: "Guia de Transferência",
  NF: "Nota Fiscal",
  GF: "Guia de Fornecimento",
  NS: "Nota de Suprimento",
  DESCARGA: "Descarga de Material",
};

export const SITUACOES = ["lancado", "pendente"] as const;
export type Situacao = (typeof SITUACOES)[number];

export const ROTULO_SITUACAO: Record<Situacao, string> = {
  lancado: "Lançado",
  pendente: "Pendente",
};

export const PERFIS = ["admin", "operador", "consulta"] as const;
export type Perfil = (typeof PERFIS)[number];

export const ROTULO_PERFIL: Record<Perfil, string> = {
  admin: "Administrador",
  operador: "Operador",
  consulta: "Consulta",
};

export const DESCRICAO_PERFIL: Record<Perfil, string> = {
  admin: "Cadastra, edita, exclui e gerencia os usuários da seção.",
  operador: "Cadastra e edita documentos. Não exclui nem gerencia usuários.",
  consulta: "Apenas visualiza e busca documentos.",
};

export const POSTOS = [
  "Sd",
  "Cb",
  "3º Sgt",
  "2º Sgt",
  "1º Sgt",
  "S Ten",
  "Asp",
  "2º Ten",
  "1º Ten",
  "Cap",
  "Maj",
  "Ten Cel",
  "Cel",
  "Civ",
] as const;

export interface Usuario {
  id: number;
  username: string;
  nome: string;
  posto: string;
  role: Perfil;
  ativo: number;
  created_at: string;
  last_login_at: string | null;
}

export interface Documento {
  id: number;
  tipo: TipoDocumento;
  numero: string;
  ns_numero: string | null;
  ns_data: string | null;
  data_documento: string | null;
  om_origem: string | null;
  om_destino: string | null;
  situacao: Situacao;
  observacoes: string | null;
  criado_por: number | null;
  created_at: string;
  updated_at: string;
}

export interface DocumentoComAutor extends Documento {
  autor_nome: string | null;
  autor_posto: string | null;
  total_anexos: number;
}

export interface Anexo {
  id: number;
  documento_id: number;
  arquivo: string;
  nome_original: string;
  mime: string;
  tamanho: number;
  enviado_por: number | null;
  created_at: string;
}

export const MIMES_PERMITIDOS = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/heic",
  "application/pdf",
] as const;

export const TAMANHO_MAX_ANEXO = 15 * 1024 * 1024; // 15 MB por arquivo
