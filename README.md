# Controle Almox 11 CT

Sistema web para a seção de almoxarifado registrar, buscar e conferir os
documentos que passam pela seção: **GT**, **NF**, **GF**, **NS** e
**descargas de material** — com a foto ou o PDF do documento anexado.

O ponto central: **os dados ficam no servidor, não no navegador**. Se o
Sd Tesluk cadastra uma GT na máquina dele, o Sd Fernandes abre o sistema na
máquina dele e a GT já está lá. Todo mundo vê o mesmo cadastro, e dá para saber
o que já foi lançado e o que ainda está pendente.

---

## O que o sistema faz

**Documentos**
- Cadastro de GT, NF, GF e NS com número, data, OM de origem/destino e observações.
- GT, NF e GF guardam também o número da **NS que as acompanha**.
- Situação de cada documento: **lançado** ou **pendente** — trocável em um
  clique na tela do documento.
- Aviso automático de **número repetido** no cadastro, com opção de confirmar
  quando for mesmo outro documento de mesmo número (ex.: de outro ano).
- Busca por número, NS, OM ou observação, com filtros de tipo, situação e período.

**Descargas de material**
- Área própria, separada dos demais documentos, com listagem e filtros próprios.

**Anexos**
- Foto ou PDF do documento, vários por registro (até 12, 15 MB cada).
- Aceita JPG, PNG, WEBP, HEIC e PDF — serve tanto para foto de celular quanto
  para digitalização.
- Galeria com ampliação da imagem e download do arquivo.
- **Os arquivos não ficam em pasta pública**: só são entregues a quem tem sessão
  válida. Um link copiado não abre para quem não está logado.

**Acesso e segurança**
- Cada militar tem usuário e senha próprios. Não existe cadastro aberto: só o
  administrador cria acessos.
- Três perfis: **Administrador** (tudo, inclusive gerenciar usuários),
  **Operador** (cadastra e edita) e **Consulta** (só visualiza).
- Senhas guardadas com `scrypt` + sal aleatório — nunca em texto puro.
- Sessão de 12 horas em cookie `httpOnly`, com bloqueio temporário após 6
  tentativas de senha erradas.
- Registro de auditoria: quem cadastrou, editou, anexou ou excluiu o quê e quando.
- Ao sair da seção, o militar é **desativado** em vez de excluído, para o
  histórico do que ele cadastrou continuar íntegro.

**Interface**
- Responsiva de verdade: tabela no computador, cartões e barra inferior no celular.
- Tema claro e escuro, com a preferência salva na máquina.

---

## Tecnologias

| Camada | Escolha | Por quê |
| --- | --- | --- |
| Framework | Next.js 16 (App Router) + React 19 + TypeScript | Server Components e Server Actions: pouco JavaScript no cliente, formulários leves em máquina fraca |
| Estilo | Tailwind CSS v4 | Tokens de tema em CSS puro, claro/escuro sem biblioteca extra |
| Banco | SQLite (`better-sqlite3`) | Um arquivo só. Backup é copiar a pasta; não exige instalar servidor de banco no quartel |
| Autenticação | Própria, com `node:crypto` | Sem serviço externo: o sistema funciona **sem internet**, na rede interna |
| Arquivos | Disco local, servidos por rota autenticada | A foto de um documento nunca fica exposta publicamente |

Nenhuma dependência de serviço na nuvem. O mesmo código roda igual num
computador da seção e num servidor na internet.

---

## Rodando na sua máquina (desenvolvimento)

Requer [Node.js](https://nodejs.org) 20 ou superior.

```bash
npm install
```

```bash
npm run dev
```

Abra `http://localhost:3000`. Na primeira vez o sistema mostra a tela de
**primeiro acesso**, onde você cria a conta de administrador.

### Dados de demonstração

Para ver o sistema cheio (34 documentos, 4 usuários, fotos fictícias geradas
na hora):

```bash
npm run semear -- --reset
```

Usuários criados: `tesluk` (admin), `fernandes` e `almeida` (operadores),
`ribeiro` (consulta). Senha de todos: `almox2026`.

> **Atenção:** `--reset` apaga tudo que existir no banco. Use apenas na cópia de
> demonstração, nunca na instalação real da seção.

---

## Instalando na rede do quartel

A ideia: **um** computador da seção roda o sistema, e os outros acessam pelo
navegador, digitando o IP dessa máquina. Não precisa de internet.

**1. Na máquina que vai servir**, instale o Node.js e copie a pasta do projeto.
Depois:

```bash
npm install
```

```bash
npm run build
```

**2. Escolha onde os dados vão ficar.** Crie um arquivo `.env.local` na raiz do
projeto (veja `.env.example`):

```
ALMOX_DATA_DIR=D:/almox-dados
ALMOX_COOKIE_SECURE=false
```

Guardar os dados **fora** da pasta do projeto facilita o backup e evita perder
tudo ao atualizar o sistema.

> `ALMOX_COOKIE_SECURE` precisa continuar `false` em rede local. Cookie `secure`
> só trafega por HTTPS; como o acesso é `http://192.168.x.x`, ligá-lo faria o
> login parar de funcionar sem dar erro claro.

**3. Suba o sistema:**

```bash
npm run start:rede
```

**4. Libere a porta no firewall do Windows** (Prompt de Comando como
administrador, uma vez só):

```bash
netsh advfirewall firewall add rule name="Controle Almox 11 CT" dir=in action=allow protocol=TCP localport=3000
```

**5. Descubra o IP da máquina** com `ipconfig` (procure "Endereço IPv4", algo
como `192.168.1.8`). Nos outros computadores, acesse:

```
http://192.168.1.8:3000
```

**6. No primeiro acesso**, crie a conta de administrador. Depois, em
**Usuários**, cadastre um acesso para cada militar da seção e entregue a senha
provisória pessoalmente, pedindo que troquem em **Minha conta**.

### Backup

Todo o sistema — banco e fotos — está dentro da pasta `ALMOX_DATA_DIR`:

```
almox-dados/
├── almox.db          banco de dados
└── uploads/          fotos e PDFs dos documentos
```

Copiar essa pasta é o backup completo. Faça isso periodicamente, com o sistema
parado, para um pen drive ou outra máquina. Restaurar é copiar de volta.

### Deixar o sistema subindo sozinho

No Agendador de Tarefas do Windows, crie uma tarefa que execute
`npm run start:rede` na pasta do projeto, com o gatilho "Ao iniciar o
computador" e a opção "Executar estando o usuário conectado ou não".

---

## Publicando uma cópia de demonstração na internet

Serve como portfólio, com **dados fictícios apenas**.

O sistema guarda dados em disco (SQLite + arquivos), então precisa de uma
hospedagem com **disco persistente** — Render, Railway, Fly.io ou uma VPS.
**Vercel não serve** para esta versão: o sistema de arquivos é efêmero e o banco
seria apagado a cada implantação.

Configuração na hospedagem:

- Build: `npm install && npm run build`
- Start: `npm start`
- Disco persistente montado em, por exemplo, `/dados`
- Variáveis de ambiente:
  - `ALMOX_DATA_DIR=/dados`
  - `ALMOX_COOKIE_SECURE=true` (a hospedagem serve por HTTPS)

Depois do primeiro deploy, rode `npm run semear -- --reset` no console da
hospedagem para popular a demonstração.

> **Não publique documentos reais da OM na internet.** Documento de
> almoxarifado militar, mesmo administrativo, é assunto de norma interna:
> a instalação real deve ficar na rede do quartel. A cópia na nuvem existe só
> para demonstrar o sistema, com dados inventados.

---

## Estrutura do projeto

```
src/
├── app/
│   ├── (sistema)/           telas internas, protegidas por sessão
│   │   ├── page.tsx         painel inicial
│   │   ├── documentos/      lista, cadastro, detalhe e edição
│   │   ├── descargas/       área exclusiva das descargas
│   │   ├── usuarios/        gerenciamento de acessos (admin)
│   │   └── conta/           dados e troca de senha do próprio usuário
│   ├── api/anexos/[id]/     entrega de arquivo com verificação de sessão
│   ├── login/
│   └── primeiro-acesso/     criação do administrador inicial
├── actions/                 Server Actions (gravação e validação)
├── components/              componentes de interface
└── lib/
    ├── db.ts                conexão SQLite e schema
    ├── auth.ts              senhas, sessões e permissões
    ├── consultas.ts         leitura do banco
    └── types.ts             tipos e rótulos do domínio
scripts/semear.mts           gerador de dados de demonstração
```

---

## Licença

MIT.
