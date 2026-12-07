$apiDir = Join-Path $PSScriptRoot "MiniMaestroApi\MiniMaestroApi"
$uiDir  = Join-Path $PSScriptRoot "mini-maestro-ui"

Write-Output "Backend (API) ve Frontend (Vite) baslatiliyor..."
$apiJob = Start-Job -ScriptBlock { param($d) Set-Location $d; dotnet run --urls "http://localhost:5099" } -ArgumentList $apiDir
$uiJob  = Start-Job -ScriptBlock { param($d) Set-Location $d; npm run dev } -ArgumentList $uiDir

try {
  while ($true) {
    Receive-Job -Job $apiJob -ErrorAction SilentlyContinue
    Receive-Job -Job $uiJob  -ErrorAction SilentlyContinue
    Start-Sleep -Milliseconds 600
  }
} finally {
  Stop-Job -Job $apiJob, $uiJob -ErrorAction SilentlyContinue
  Remove-Job -Job $apiJob, $uiJob -Force -ErrorAction SilentlyContinue
}