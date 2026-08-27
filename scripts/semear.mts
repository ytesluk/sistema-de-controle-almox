/**
 * Popula o banco com dados FICTÍCIOS para demonstração.
 *
 *   npm run semear -- --reset
 *
 * Serve para a cópia de portfólio publicada na nuvem. Nunca rode isto na
 * instalação real da seção: com --reset ele apaga tudo que existe.
 */
import zlib from "node:zlib";
import { randomBytes, scryptSync } from "node:crypto";
import fs from "node:fs";
import { caminhoAnexo, db } from "../src/lib/db.ts";

const RESETAR = process.argv.includes("--reset");
const SENHA_DEMO = "almox2026";

// ---------------------------------------------------------------- utilidades

/** Mesmo formato de src/lib/auth.ts — mantenha os dois em sincronia. */
function gerarHashSenha(senha: string): string {
  const sal = randomBytes(16);
  return `scrypt$${sal.toString("hex")}$${scryptSync(senha, sal, 64).toString("hex")}`;
}

const TABELA_CRC = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});

function crc32(dados: Buffer): number {
  let c = 0xffffffff;
  for (const byte of dados) c = TABELA_CRC[(c ^ byte) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function bloco(tipo: string, dados: Buffer): Buffer {
  const rotulo = Buffer.from(tipo, "ascii");
  const tamanho = Buffer.alloc(4);
  tamanho.writeUInt32BE(dados.length, 0);
  const verificacao = Buffer.alloc(4);
  verificacao.writeUInt32BE(crc32(Buffer.concat([rotulo, dados])), 0);
  return Buffer.concat([tamanho, rotulo, dados, verificacao]);
}

type Pixel = [number, number, number];

/** PNG RGB sem dependência externa: evita subir imagens binárias no repositório. */
function criarPng(
  largura: number,
  altura: number,
  pintar: (x: number, y: number) => Pixel,
): Buffer {
  const porLinha = largura * 3 + 1;
  const cru = Buffer.alloc(porLinha * altura);

  for (let y = 0; y < altura; y++) {
    cru[y * porLinha] = 0; // filtro "none"
    for (let x = 0; x < largura; x++) {
      const [r, g, b] = pintar(x, y);
      const p = y * porLinha + 1 + x * 3;
      cru[p] = r;
      cru[p + 1] = g;
      cru[p + 2] = b;
    }
  }

  const cabecalho = Buffer.alloc(13);
  cabecalho.writeUInt32BE(largura, 0);
  cabecalho.writeUInt32BE(altura, 4);
  cabecalho[8] = 8; // bits por canal
  cabecalho[9] = 2; // RGB

  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    bloco("IHDR", cabecalho),
    bloco("IDAT", zlib.deflateSync(cru, { level: 9 })),
    bloco("IEND", Buffer.alloc(0)),
  ]);
}

/** Desenha algo que parece a foto de um documento escaneado. */
function fotoFicticia(semente: number): Buffer {
  const L = 720;
  const A = 540;
  const margem = 46;
  const alturaCabecalho = 96;

  const linhas: { y: number; x0: number; x1: number }[] = [];
  let y = margem + alturaCabecalho + 34;
  let s = semente * 9301 + 49297;
  const proximo = () => ((s = (s * 9301 + 49297) % 233280) / 233280);

  while (y < A - margem - 20) {
    const x0 = margem + 14;
    const x1 = x0 + 300 + Math.floor(proximo() * 300);
    linhas.push({ y, x0, x1 });
    y += 26;
  }

  return criarPng(L, A, (x, y) => {
    if (x < margem || x >= L - margem || y < margem || y >= A - margem) {
      return [214, 216, 210]; // mesa em volta do papel
    }
    if (
      x === margem ||
      x === L - margem - 1 ||
      y === margem ||
      y === A - margem - 1
    ) {
      return [176, 180, 170]; // borda da folha
    }
    if (y < margem + alturaCabecalho) {
      const dentro =
        x > margem + 14 && x < L - margem - 14 && y > margem + 22 && y < margem + 74;
      return dentro ? [72, 82, 62] : [246, 246, 242];
    }
    for (const linha of linhas) {
      if (y >= linha.y && y < linha.y + 9 && x >= linha.x0 && x < linha.x1) {
        return [124, 128, 118];
      }
    }
    return [250, 250, 247];
  });
}

// ---------------------------------------------------------------- dados falsos

const USUARIOS = [
  { username: "tesluk", nome: "Tesluk", posto: "Sd", role: "admin" },
  { username: "fernandes", nome: "Fernandes", posto: "Sd", role: "operador" },
  { username: "almeida", nome: "Almeida", posto: "Cb", role: "operador" },
  { username: "ribeiro", nome: "Ribeiro", posto: "3º Sgt", role: "consulta" },
];

const OMS = [
  "11º CT",
  "1º B Log",
  "Base Adm Gu",
  "12ª Cia Com",
  "Dep Sup 4",
  "5º B Sup",
];

const MATERIAIS = [
  "Material de expediente para a seção",
  "Peças de reposição de viatura",
  "Fardamento — remessa trimestral",
  "Material de limpeza e higiene",
  "Equipamento de informática",
  "Gêneros alimentícios",
  "Material elétrico e hidráulico",
  "Munição de instrução",
];

function dataAleatoria(diasAtras: number): string {
  const data = new Date();
  data.setDate(data.getDate() - diasAtras);
  return data.toISOString().slice(0, 10);
}

// ---------------------------------------------------------------- execução

if (RESETAR) {
  db.exec(`DELETE FROM anexos;
           DELETE FROM auditoria;
           DELETE FROM sessions;
           DELETE FROM documentos;
           DELETE FROM users;
           DELETE FROM sqlite_sequence;`);
  console.log("Banco limpo.");
}

const usuariosExistentes = db
  .prepare(`SELECT COUNT(*) AS total FROM users`)
  .get() as { total: number };

if (usuariosExistentes.total > 0) {
  console.error(
    "Já existem usuários no banco. Use --reset para apagar tudo antes de semear.",
  );
  process.exit(1);
}

const hash = gerarHashSenha(SENHA_DEMO);
const idsUsuarios: number[] = [];

for (const usuario of USUARIOS) {
  const info = db
    .prepare(
      `INSERT INTO users (username, nome, posto, password_hash, role, last_login_at)
       VALUES (?, ?, ?, ?, ?, datetime('now', '-' || ? || ' hours'))`,
    )
    .run(
      usuario.username,
      usuario.nome,
      usuario.posto,
      hash,
      usuario.role,
      Math.floor(Math.random() * 72),
    );
  idsUsuarios.push(Number(info.lastInsertRowid));
}

const TIPOS = ["GT", "GT", "GT", "NF", "NF", "GF", "GF", "DESCARGA"] as const;
const SITUACOES = ["pendente", "lancado", "lancado", "lancado"] as const;

const inserirDocumento = db.prepare(
  `INSERT INTO documentos
     (tipo, numero, ns_numero, ns_data, data_documento, om_origem, om_destino,
      situacao, observacoes, criado_por, created_at, updated_at)
   VALUES
     (@tipo, @numero, @ns_numero, @ns_data, @data_documento, @om_origem, @om_destino,
      @situacao, @observacoes, @criado_por,
      datetime('now', '-' || @dias || ' days'),
      datetime('now', '-' || @dias || ' days'))`,
);

const inserirAnexo = db.prepare(
  `INSERT INTO anexos (documento_id, arquivo, nome_original, mime, tamanho, enviado_por)
   VALUES (?, ?, ?, 'image/png', ?, ?)`,
);

const inserirAuditoria = db.prepare(
  `INSERT INTO auditoria (user_id, acao, documento_id, detalhe, created_at)
   VALUES (?, 'cadastrou', ?, ?, datetime('now', '-' || ? || ' days'))`,
);

const contador = { GT: 1200, NF: 2200, GF: 4400, DESCARGA: 10 };
let comFoto = 0;

for (let i = 0; i < 34; i++) {
  const tipo = TIPOS[i % TIPOS.length];
  contador[tipo] += 1 + Math.floor(Math.random() * 3);

  const numero =
    tipo === "DESCARGA"
      ? `${String(contador.DESCARGA).padStart(3, "0")}/2026`
      : String(contador[tipo]);

  const temNs = tipo === "GT" || tipo === "NF" || tipo === "GF";
  const dias = Math.floor(Math.random() * 120);
  const autor = idsUsuarios[Math.floor(Math.random() * 3)]; // o de consulta não cadastra

  // A NS costuma ter data própria, alguns dias antes ou depois do documento.
  const diasNs = dias + Math.floor(Math.random() * 11) - 5;

  const info = inserirDocumento.run({
    tipo,
    numero,
    ns_numero: temNs ? String(3100 + Math.floor(Math.random() * 400)) : null,
    ns_data: temNs ? dataAleatoria(Math.max(0, diasNs)) : null,
    data_documento: dataAleatoria(dias),
    om_origem: OMS[Math.floor(Math.random() * OMS.length)],
    om_destino: tipo === "DESCARGA" ? null : OMS[Math.floor(Math.random() * OMS.length)],
    situacao: SITUACOES[Math.floor(Math.random() * SITUACOES.length)],
    observacoes:
      Math.random() > 0.35
        ? MATERIAIS[Math.floor(Math.random() * MATERIAIS.length)]
        : null,
    criado_por: autor,
    dias,
  });

  const documentoId = Number(info.lastInsertRowid);
  inserirAuditoria.run(autor, documentoId, `${tipo} ${numero}`, dias);

  // Dois em cada três documentos ganham foto, como acontece na prática.
  if (i % 3 !== 2) {
    const png = fotoFicticia(i + 1);
    const nomeEmDisco = `demo-${documentoId}.png`;
    fs.writeFileSync(caminhoAnexo(nomeEmDisco), png);
    inserirAnexo.run(
      documentoId,
      nomeEmDisco,
      `${tipo.toLowerCase()}-${numero.replace("/", "-")}.png`,
      png.length,
      autor,
    );
    comFoto++;
  }
}

console.log(`
Dados de demonstração criados.

  usuários : ${USUARIOS.map((u) => u.username).join(", ")}
  senha    : ${SENHA_DEMO}
  documentos: 34 (${comFoto} com foto)

Estes acessos são públicos e existem só para demonstração.
`);
