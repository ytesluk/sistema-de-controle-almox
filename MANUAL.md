# Controle Almox 11 CT — manual da seção

> Imprima estas páginas e deixe junto ao computador que roda o sistema.

---

## 1. Como funciona, em uma frase

**Um** computador da seção roda o sistema; os outros acessam pelo navegador.
Todos veem os mesmos documentos, cadastrados uma vez só.

- **Computador que roda:** ****________________________________________****
- **Endereço de acesso:** `http://______________________:3000`
- **Administrador do sistema:** ****________________________________________****

*(preencha à mão depois da instalação)*

---

## 2. A regra mais importante

O computador que roda o sistema precisa estar **ligado e com sessão aberta**
para os outros conseguirem acessar.

> **Se ele for desligado, o sistema sai do ar para a seção inteira.**
> Ninguém perde nada — os documentos continuam salvos —, mas ninguém acessa
> até a máquina ser ligada de novo.

Na janela preta escrita *"Controle Almox 11 CT — servidor"*: **não feche**.
Pode minimizar à vontade. Fechar aquela janela derruba o sistema.

---

## 3. O sistema saiu do ar. O que fazer

1. Vá até o computador que roda o sistema e **ligue**, se estiver desligado.
2. Faça login no Windows. O sistema sobe sozinho em cerca de 30 segundos.
3. Se não subir, abra a pasta do sistema, entre em `instalacao` e dê dois
   cliques em **`iniciar.bat`**.
4. Confira acessando `http://localhost:3000` nessa própria máquina.

Se aparecer erro na janela preta, tire uma foto da tela antes de fechar —
ela diz o que houve.

---

## 4. Cadastrar acesso para militar novo

Só o **administrador** faz isso.

1. Entrar no sistema → menu **Usuários**
2. **Cadastrar acesso de um militar**
3. Preencher posto, nome de guerra e usuário; o sistema **gera a senha**
4. Escolher o perfil:
   - **Administrador** — faz tudo, inclusive gerenciar usuários
   - **Operador** — cadastra e edita documentos (a maioria)
   - **Consulta** — só visualiza
5. **Anotar a senha antes de salvar** — ela não é mostrada de novo
6. Entregar pessoalmente e pedir para trocar em **Minha conta**

**Militar que sai da seção:** use **Desativar**, não exclua. O acesso é
bloqueado na hora e o histórico do que ele cadastrou continua correto.

---

## 5. Backup — toda sexta-feira

Sem backup, um defeito no computador leva tudo junto.

1. Espete o pen drive
2. Na pasta do sistema, entre em `instalacao` e dê dois cliques em
   **`backup.bat`**
3. Digite a letra do pen drive (ex.: `E:\`) e pressione ENTER
4. Confira a mensagem: ela informa quantos documentos e anexos foram copiados

Pode fazer com o sistema em uso — não atrapalha ninguém.

Guarde as **4 cópias mais recentes** e apague as antigas.

| Data | Quem fez | Documentos | Onde guardou |
| --- | --- | --- | --- |
|  |  |  |  |
|  |  |  |  |
|  |  |  |  |
|  |  |  |  |

---

## 6. Emergências

### Perdemos a senha do administrador

Na pasta do sistema, abra o Prompt de Comando e rode:

```
npm run redefinir-admin
```

Ele lista quem tem acesso. Depois, para trocar a senha:

```
npm run redefinir-admin -- USUARIO "NovaSenhaAqui"
```

Faça isso com o sistema parado. A pessoa entra com a senha nova e troca em
**Minha conta**.

### Precisamos restaurar um backup

1. **Pare o sistema** (feche a janela preta do servidor)
2. Copie `almox.db` e a pasta `uploads` do backup de volta para a pasta de
   dados, substituindo os que estiverem lá
3. Inicie de novo pelo `iniciar.bat`

> Restaurar apaga tudo que foi cadastrado **depois** da data do backup.

### Os outros computadores não acessam, mas nesta máquina funciona

É o firewall bloqueando. Peça a quem tem acesso de administrador do Windows
para rodar, no Prompt como administrador:

```
netsh advfirewall firewall add rule name="Controle Almox 11 CT (porta 3000)" dir=in action=allow protocol=TCP localport=3000
```

### O endereço parou de funcionar do nada

O IP da máquina provavelmente mudou. Nela, abra o Prompt e rode `ipconfig`;
o novo endereço é o **Endereço IPv4**. Para não acontecer de novo, peça um
**IP fixo** à seção técnica.

---

## 7. O que NUNCA fazer

- **Não apague a pasta de dados.** É onde estão os documentos e as fotos.
- **Não mexa no arquivo `almox.db`** por fora do sistema.
- **Não compartilhe login.** Cada militar tem o seu — é o que permite saber
  quem cadastrou o quê.
- **Não publique os documentos na internet.** O sistema é para a rede interna.

---

## 8. Onde fica cada coisa

| O quê | Onde |
| --- | --- |
| Sistema (programa) | ****________________________________________**** |
| Dados (banco + fotos) | ****________________________________________**** |
| Iniciar o sistema | `instalacao\iniciar.bat` |
| Fazer backup | `instalacao\backup.bat` |
| Instalar em outra máquina | `instalacao\instalar.bat` |

O sistema **não usa internet**. Funciona só na rede do quartel.
