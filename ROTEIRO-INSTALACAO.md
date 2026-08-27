# Roteiro de instalação na seção

> Imprima e vá marcando. Reserve **1 hora** — a instalação leva uns 15 minutos,
> o resto é conferir e passar o serviço.

---

## ANTES DE IR

### O que levar

- [ ] Pen drive com a pasta `controle-almox-11ct` (gerada pelo `preparar-entrega.bat`)
- [ ] Este roteiro impresso
- [ ] O `MANUAL.md` impresso, para deixar na seção
- [ ] Celular, para testar o acesso pela rede

### O que confirmar antes

- [ ] **Qual computador** vai rodar o sistema
- [ ] **Quem** vai ser o administrador do sistema — e que ele estará presente
- [ ] Se você (ou alguém junto) tem **senha de administrador do Windows** naquela
      máquina. É necessária para instalar o Node.js e liberar o firewall.
      Sem isso, a instalação para no meio.

> Se não tiver acesso de administrador, fale antes com a seção técnica e marque
> junto com eles. Não adianta descobrir isso na hora.

---

## PARTE 1 — Preparar a máquina

### 1.1 Instalar o Node.js

- [ ] Abrir `https://nodejs.org` e baixar a versão **LTS**
- [ ] Instalar aceitando tudo como vem (Avançar até o fim)
- [ ] Conferir: abrir o Prompt de Comando e digitar `node --version`

Tem que aparecer algo como `v22.x` ou maior. Se disser que não reconhece o
comando, **feche e abra o Prompt de novo** — só depois disso ele enxerga.

### 1.2 Copiar o sistema para o disco

- [ ] Espetar o pen drive
- [ ] Copiar a pasta `controle-almox-11ct` para `C:\`

Resultado: `C:\controle-almox-11ct`

> **Não rode o sistema de dentro do pen drive.** Ele precisa ficar no disco.

---

## PARTE 2 — Instalar

### 2.1 Rodar o instalador

- [ ] Abrir `C:\controle-almox-11ct\instalacao`
- [ ] Clicar com o **botão direito** em `instalar.bat`
- [ ] Escolher **Executar como administrador**

### 2.2 Responder a única pergunta

> `Caminho da pasta de dados [C:\AlmoxDados]`

- [ ] Pressionar **ENTER** para aceitar

Essa é a pasta que guarda os documentos e as fotos. É ela que o backup copia.

### 2.3 Aguardar

Leva de 3 a 5 minutos. Ele passa por 6 etapas, marcando `[ok]` em verde:

1. Conferindo o Node.js
2. Onde ficam o banco e as fotos
3. Preparando o sistema *(a parte demorada)*
4. Fazendo o sistema subir sozinho
5. Liberando o acesso pela rede
6. Pronto

- [ ] Todas as 6 etapas marcaram `[ok]`

> Se alguma marcar `[!]` amarelo, **não ignore** — veja a seção
> "Se der problema" no fim deste roteiro.

### 2.4 Anotar o endereço

No fim ele mostra o endereço dos outros computadores. Anote aqui:

### `http://_________________________:3000`

- [ ] Endereço anotado
- [ ] Pressionar ENTER quando perguntar `Iniciar o sistema agora?`

---

## PARTE 3 — Configurar

### 3.1 Criar a conta do administrador

O navegador abre sozinho na tela **Configuração inicial do sistema**.

> **Quem preenche é o seu sucessor, não você.** A senha é dele, e é melhor
> que você nunca a saiba.

- [ ] Ele preenche posto, nome de guerra, usuário e senha
- [ ] Ele **anota a senha** em lugar seguro
- [ ] Entrou no sistema e viu o painel vazio

### 3.2 Cadastrar os militares da seção

Com ele no comando, em **Usuários → Cadastrar acesso de um militar**:

| Posto/Nome | Usuário | Perfil | Senha entregue |
| --- | --- | --- | --- |
|  |  |  | [ ] |
|  |  |  | [ ] |
|  |  |  | [ ] |
|  |  |  | [ ] |
|  |  |  | [ ] |

Perfis: **Operador** para quem cadastra documento (a maioria), **Consulta**
para quem só olha, **Administrador** só para quem gerencia acessos.

- [ ] Todos cadastrados
- [ ] Senhas entregues **pessoalmente**, com o pedido de trocar em *Minha conta*

---

## PARTE 4 — Conferir que funciona

Não pule esta parte. É aqui que os problemas aparecem, enquanto você ainda
está lá para resolver.

- [ ] **Na máquina servidora:** abrir `http://localhost:3000` e entrar
- [ ] **Em outro computador da seção:** abrir o endereço anotado e entrar
- [ ] **No celular** (no Wi-Fi do quartel): abrir o endereço e entrar
- [ ] **Cadastrar uma GT de verdade, com foto tirada na hora pelo celular**
- [ ] **Em outro computador:** confirmar que a GT apareceu com a foto

> Esse último item é a prova de que o sistema faz o que foi feito para fazer:
> um cadastra, todos veem.

- [ ] **Fazer um backup junto com o sucessor**, do início ao fim
      (`instalacao\backup.bat`), para ele já ter feito uma vez

---

## PARTE 5 — Passar o serviço

- [ ] Preencher à mão os campos do `MANUAL.md` impresso:
      qual computador, qual endereço, quem é o administrador
- [ ] Deixar o manual **junto ao computador servidor**
- [ ] Mostrar ao sucessor, na prática:
  - [ ] Como cadastrar acesso de militar novo
  - [ ] Como **desativar** quem sai da seção (não excluir)
  - [ ] Como fazer o backup e onde guardar
  - [ ] O que fazer se o sistema cair (`iniciar.bat`)
- [ ] Avisar a seção inteira das duas regras da máquina servidora:
  - [ ] **Não fechar** a janela preta do servidor
  - [ ] Desligar aquele computador **derruba o sistema para todos**

### Deixar combinado

- [ ] **Dia fixo do backup** (sugestão: toda sexta) e quem faz
- [ ] Pedir à seção técnica um **IP fixo** para a máquina — senão o endereço
      muda sozinho um dia e ninguém entende por quê

---

## SE DER PROBLEMA

### "node não é reconhecido como comando"

O Node.js não instalou, ou o Prompt está aberto desde antes. Feche e abra o
Prompt de novo. Se persistir, reinstale o Node.js.

### A etapa 3 falhou no `npm install`

Provavelmente a máquina está sem internet ou atrás de proxy. Confirme abrindo
um site no navegador. Se a rede exigir proxy, a seção técnica precisa
configurá-lo para o npm.

### Etapa 5 marcou `[!]` — firewall não liberado

O instalador não estava como administrador. Funciona na máquina servidora,
mas os outros computadores não acessam. Rode no Prompt **como administrador**:

```
netsh advfirewall firewall add rule name="Controle Almox 11 CT (porta 3000)" dir=in action=allow protocol=TCP localport=3000
```

### Etapa 4 marcou `[!]` — tarefa automática não criada

O sistema funciona, mas alguém terá que abrir `instalacao\iniciar.bat` toda
vez que ligar o computador. Anote isso no manual, em destaque.

### "Porta 3000 já está em uso"

Outro programa ocupou a porta. Reinicie o computador e tente de novo.

### Os outros acessam, mas o celular não

O celular está em outro Wi-Fi — provavelmente numa rede de visitantes,
separada da rede do quartel. Confirme com a seção técnica.

---

## DEPOIS QUE VOCÊ SAIR

O sucessor tem tudo o que precisa no `MANUAL.md`. Os dois pontos que
costumam derrubar sistemas assim:

1. **Backup que ninguém faz.** Por isso combine dia fixo e responsável.
2. **Senha de administrador perdida.** Existe socorro para isso
   (`npm run redefinir-admin`), e está no manual — mas mostre onde está.
