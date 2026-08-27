# Instalação do Controle Almox 11 CT na máquina que vai servir a seção.
# Roda uma vez só. Pode rodar de novo sem problema: nada é duplicado.

$ErrorActionPreference = "Stop"
$projeto = Split-Path -Parent $PSScriptRoot
$tarefa  = "Controle Almox 11 CT"
$porta   = 3000

function Titulo($texto) {
  Write-Host ""
  Write-Host "=== $texto ===" -ForegroundColor Cyan
}
function Ok($texto)    { Write-Host "  [ok] $texto" -ForegroundColor Green }
function Aviso($texto) { Write-Host "  [!]  $texto" -ForegroundColor Yellow }
function Erro($texto)  { Write-Host "  [X]  $texto" -ForegroundColor Red }

Write-Host ""
Write-Host "  CONTROLE ALMOX 11 CT - instalacao" -ForegroundColor White
Write-Host "  Pasta do sistema: $projeto"

# ---------------------------------------------------------------- 1. Node.js

Titulo "1. Conferindo o Node.js"

$node = Get-Command node -ErrorAction SilentlyContinue
if (-not $node) {
  Erro "O Node.js nao esta instalado nesta maquina."
  Write-Host ""
  Write-Host "  Baixe a versao LTS em https://nodejs.org e instale."
  Write-Host "  Depois rode este instalador de novo."
  Write-Host ""
  Read-Host "  Pressione ENTER para fechar"
  exit 1
}

$versao = (& node --version).TrimStart("v")
$maior  = [int]($versao.Split(".")[0])
if ($maior -lt 20) {
  Erro "Node.js $versao e antigo demais. O sistema precisa da versao 20 ou maior."
  Read-Host "  Pressione ENTER para fechar"
  exit 1
}
Ok "Node.js $versao"

# ------------------------------------------------------------ 2. Pasta de dados

Titulo "2. Onde ficam o banco de dados e as fotos"

Write-Host "  Esta pasta guarda TUDO: documentos, fotos e usuarios."
Write-Host "  Fica separada do sistema para o backup ser simples e para"
Write-Host "  nao se perder quando o sistema for atualizado."
Write-Host ""

$padrao = "C:\AlmoxDados"
$dados = Read-Host "  Caminho da pasta de dados [$padrao]"
if ([string]::IsNullOrWhiteSpace($dados)) { $dados = $padrao }

if (-not (Test-Path $dados)) {
  New-Item -ItemType Directory -Path $dados -Force | Out-Null
  Ok "Pasta criada: $dados"
} else {
  Ok "Pasta ja existe: $dados (os dados atuais serao mantidos)"
}

# O Next.js le este arquivo sozinho ao iniciar.
$envPath = Join-Path $projeto ".env.local"
@"
ALMOX_DATA_DIR=$($dados -replace '\\', '/')
ALMOX_COOKIE_SECURE=false
"@ | Out-File -FilePath $envPath -Encoding utf8 -Force
Ok "Configuracao gravada em .env.local"

# ------------------------------------------------------------ 3. Preparar o app

Titulo "3. Preparando o sistema (demora alguns minutos)"

Push-Location $projeto
try {
  Write-Host "  Instalando dependencias..."
  # --ignore-scripts e obrigatorio aqui. O better-sqlite3 ja traz o binario
  # pronto para Windows dentro do pacote, mas o npm tenta recompilar assim
  # mesmo (porque o pacote tem binding.gyp) e isso falha em maquina sem
  # Visual Studio -- que e o caso de praticamente todo computador de secao.
  & npm install --ignore-scripts --no-audit --no-fund
  if ($LASTEXITCODE -ne 0) { throw "npm install falhou" }
  Ok "Dependencias instaladas"

  Write-Host "  Conferindo o modulo do banco de dados..."
  & node -e "require('better-sqlite3'); process.exit(0)"
  if ($LASTEXITCODE -ne 0) {
    throw "O modulo better-sqlite3 nao carregou nesta maquina. Sem ele o sistema nao funciona."
  }
  Ok "Banco de dados operacional"

  Write-Host "  Compilando..."
  & npm run build
  if ($LASTEXITCODE -ne 0) { throw "npm run build falhou" }
  Ok "Sistema compilado"
}
finally {
  Pop-Location
}

# ------------------------------------------------- 4. Subir sozinho ao ligar

Titulo "4. Fazendo o sistema subir sozinho"

$iniciar = Join-Path $PSScriptRoot "iniciar.bat"

try {
  try { Unregister-ScheduledTask -TaskName $tarefa -Confirm:$false -ErrorAction Stop } catch {}

  $acao    = New-ScheduledTaskAction -Execute $iniciar -WorkingDirectory $projeto
  $gatilho = New-ScheduledTaskTrigger -AtLogOn
  $opcoes  = New-ScheduledTaskSettingsSet -AllowStartIfOnBatteries `
             -DontStopIfGoingOnBatteries -ExecutionTimeLimit ([TimeSpan]::Zero) `
             -RestartCount 3 -RestartInterval (New-TimeSpan -Minutes 1)

  Register-ScheduledTask -TaskName $tarefa -Action $acao -Trigger $gatilho `
    -Settings $opcoes -Description "Sobe o Controle Almox 11 CT para a secao." | Out-Null

  Ok "Tarefa criada: o sistema sobe sozinho quando alguem fizer login"
  Aviso "Se esta maquina tiver mais de uma conta do Windows, rode este"
  Aviso "instalador uma vez em cada conta."
}
catch {
  Aviso "Nao foi possivel criar a tarefa automatica: $($_.Exception.Message)"
  Aviso "O sistema ainda funciona, mas alguem tera que abrir o"
  Aviso "'iniciar.bat' manualmente toda vez que ligar o computador."
}

# --------------------------------------------------------------- 5. Firewall

Titulo "5. Liberando o acesso pela rede"

$ehAdmin = ([Security.Principal.WindowsPrincipal] `
  [Security.Principal.WindowsIdentity]::GetCurrent()
).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)

$regra = "Controle Almox 11 CT (porta $porta)"

if ($ehAdmin) {
  try {
    netsh advfirewall firewall delete rule name="$regra" | Out-Null
    netsh advfirewall firewall add rule name="$regra" dir=in action=allow `
      protocol=TCP localport=$porta | Out-Null
    Ok "Porta $porta liberada no firewall"
  } catch {
    Aviso "Falha ao liberar a porta: $($_.Exception.Message)"
  }
} else {
  Aviso "Este instalador nao esta rodando como administrador, entao a porta"
  Aviso "$porta nao foi liberada. Sem isso, os OUTROS computadores nao"
  Aviso "conseguem acessar (nesta maquina funciona normal)."
  Write-Host ""
  Write-Host "  Peca a quem tem acesso de administrador para rodar:" -ForegroundColor White
  Write-Host ""
  Write-Host "    netsh advfirewall firewall add rule name=`"$regra`" dir=in action=allow protocol=TCP localport=$porta" -ForegroundColor White
}

# ------------------------------------------------------------- 6. Endereco

Titulo "6. Pronto"

$ip = (Get-NetIPAddress -AddressFamily IPv4 -ErrorAction SilentlyContinue |
  Where-Object { $_.IPAddress -notlike "127.*" -and $_.IPAddress -notlike "169.254.*" } |
  Select-Object -First 1).IPAddress

Write-Host ""
Write-Host "  Nesta maquina, acesse:  http://localhost:$porta" -ForegroundColor White
if ($ip) {
  Write-Host "  Nos outros computadores: http://$($ip):$porta" -ForegroundColor White
  Write-Host ""
  Aviso "Anote esse endereco. Se o IP desta maquina mudar, o endereco muda."
  Aviso "Vale pedir a secao tecnica um IP fixo para ela."
}
Write-Host ""
Write-Host "  Na primeira vez o sistema pede para criar a conta de administrador."
Write-Host "  Faca isso agora e guarde a senha."
Write-Host ""

$abrir = Read-Host "  Iniciar o sistema agora? [S/n]"
if ($abrir -ne "n" -and $abrir -ne "N") {
  Start-Process $iniciar
  Start-Sleep -Seconds 6
  Start-Process "http://localhost:$porta"
}

Read-Host "  Pressione ENTER para fechar"
