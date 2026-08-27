# Gera uma cópia limpa do sistema para levar no pen drive.
#
# Deixa de fora tudo que não deve viajar:
#   data\         documentos e fotos desta cópia de teste
#   node_modules\ bibliotecas (o instalador baixa na máquina de destino)
#   .next\        compilação (o instalador refaz)
#   .git\         histórico de versões
#   .env.local    configuração desta máquina
#   *.tsbuildinfo cache de compilação
#
# A cópia resultante nasce zerada: na primeira vez o sistema pede para criar
# a conta de administrador.

$ErrorActionPreference = "Stop"
$projeto = Split-Path -Parent $PSScriptRoot

function Ok($t)    { Write-Host "  [ok] $t" -ForegroundColor Green }
function Aviso($t) { Write-Host "  [!]  $t" -ForegroundColor Yellow }

Write-Host ""
Write-Host "  PREPARAR ENTREGA - Controle Almox 11 CT" -ForegroundColor White
Write-Host "  Origem: $projeto"
Write-Host ""

$destinoBase = Read-Host "  Onde salvar a copia (ex.: E:\ do pen drive)"
if ([string]::IsNullOrWhiteSpace($destinoBase)) {
  Aviso "Nenhum destino informado. Cancelado."
  Read-Host "  Pressione ENTER para fechar"
  exit 1
}

$destino = Join-Path (Resolve-Path $destinoBase) "controle-almox-11ct"

if (Test-Path $destino) {
  Aviso "A pasta '$destino' ja existe."
  $r = Read-Host "  Apagar e gerar de novo? [s/N]"
  if ($r -ne "s" -and $r -ne "S") {
    Write-Host "  Cancelado."
    Read-Host "  Pressione ENTER para fechar"
    exit 1
  }
  Remove-Item $destino -Recurse -Force
}

Write-Host ""
Write-Host "  Copiando..." -ForegroundColor Cyan

# robocopy e nativo do Windows e lida bem com caminhos longos do node_modules.
$saida = robocopy $projeto $destino /E /NFL /NDL /NJH /NJS /NP `
  /XD "data" "node_modules" ".next" ".git" `
  /XF ".env.local" "*.log" "tsconfig.tsbuildinfo"

# robocopy usa 0-7 para sucesso; 8 ou mais e erro de verdade.
if ($LASTEXITCODE -ge 8) {
  Write-Host "  Falha ao copiar (codigo $LASTEXITCODE)" -ForegroundColor Red
  Read-Host "  Pressione ENTER para fechar"
  exit 1
}

# Conferencia: nada do que devia ficar de fora pode ter passado.
$proibidos = @("data", "node_modules", ".next", ".git", ".env.local")
$vazou = $proibidos | Where-Object { Test-Path (Join-Path $destino $_) }

Ok "Copia gerada em: $destino"

if ($vazou) {
  Aviso "Estes itens nao deviam estar la e foram removidos: $($vazou -join ', ')"
  foreach ($item in $vazou) {
    Remove-Item (Join-Path $destino $item) -Recurse -Force
  }
}
Ok "Sem dados de teste: o sistema vai nascer zerado"

$tamanho = (Get-ChildItem $destino -Recurse -File | Measure-Object Length -Sum).Sum
Ok ("Tamanho: {0:N1} MB" -f ($tamanho / 1MB))

Write-Host ""
Write-Host "  Na maquina da secao:" -ForegroundColor White
Write-Host "    1. Copie a pasta 'controle-almox-11ct' para o disco (ex.: C:\)"
Write-Host "    2. Entre em 'instalacao' e clique duas vezes em 'instalar.bat'"
Write-Host "    3. Siga as perguntas e crie a conta de administrador"
Write-Host ""
Write-Host "  Nao rode o instalador de dentro do pen drive." -ForegroundColor Yellow
Write-Host "  O sistema tem que ficar no disco da maquina." -ForegroundColor Yellow
Write-Host ""

Read-Host "  Pressione ENTER para fechar"
