$ErrorActionPreference = "Stop"
$apiUrl = "http://localhost:5099"
$apiProjectDir = Join-Path "C:\Users\ergun\OneDrive\Belgeler\GitHub\SisbimStaj\SisbimStaj\Sisbim Staj\Gun17" "MiniMaestroApi\MiniMaestroApi"

$proc = Start-Process -FilePath "dotnet" -ArgumentList "run --urls $apiUrl" -WorkingDirectory $apiProjectDir -PassThru -WindowStyle Hidden

try {
  $ready = $false
  for ($i = 0; $i -lt 60; $i++) {
    try {
      Invoke-RestMethod -Uri "$apiUrl/api/customers" -Method Get -TimeoutSec 2 | Out-Null
      $ready = $true
      break
    } catch {
      Start-Sleep -Milliseconds 500
    }
  }
  if (-not $ready) { throw "API ayaga kalkmadi." }

  $cust = Invoke-RestMethod -Uri "$apiUrl/api/customers" -Method Post -ContentType "application/json" -Body (@{ adSoyad = "Test Musteri"; eposta = "test@ornek.com"; durum = "Aktif" } | ConvertTo-Json)
  Write-Output "TC-01: PASS (Id=$($cust.id))"

  $badEmailStatus = 0
  try {
    Invoke-RestMethod -Uri "$apiUrl/api/customers" -Method Post -ContentType "application/json" -Body (@{ adSoyad = "Hatali Mail"; eposta = "gecersiz-mail"; durum = "Aktif" } | ConvertTo-Json) | Out-Null
  } catch {
    $badEmailStatus = [int]$_.Exception.Response.StatusCode
  }
  if ($badEmailStatus -ne 400) { throw "TC-02 hatali durum: $badEmailStatus" }
  Write-Output "TC-02: PASS (HTTP $badEmailStatus)"

  $proj = Invoke-RestMethod -Uri "$apiUrl/api/projects" -Method Post -ContentType "application/json" -Body (@{ customerId = $cust.id; baslik = "Test Projesi"; durum = "Devam Ediyor" } | ConvertTo-Json)
  Write-Output "TC-03: PASS (Id=$($proj.id))"

  $taskBody = @{
    projectId = $proj.id
    baslik = "Kritik Gorev"
    durum = "Bekliyor"
    oncelik = "Yüksek"
  } | ConvertTo-Json

  try {
    $task = Invoke-RestMethod -Uri "$apiUrl/api/tasks" -Method Post -ContentType "application/json; charset=utf-8" -Body ([System.Text.Encoding]::UTF8.GetBytes($taskBody))
  } catch {
    $reader = New-Object System.IO.StreamReader($_.Exception.Response.GetResponseStream())
    Write-Output "POST TASK HATA DETAYI: $($reader.ReadToEnd())"
    throw
  }

  $taskId = if ($task.id) { $task.id } else { $task.Id }
  $patchBody = '{"oncelik":"Düşük"}'
  try {
    $patched = Invoke-RestMethod -Uri "$apiUrl/api/tasks/$taskId/priority" -Method Patch -ContentType "application/json; charset=utf-8" -Body ([System.Text.Encoding]::UTF8.GetBytes($patchBody))
    Write-Output "TC-05: PASS (Id=$taskId)"
  } catch {
    $reader = New-Object System.IO.StreamReader($_.Exception.Response.GetResponseStream())
    Write-Output "PATCH HATA DETAYI: $($reader.ReadToEnd())"
    throw
  }

  Invoke-RestMethod -Uri "$apiUrl/api/customers/$($cust.id)" -Method Delete | Out-Null
  Write-Output "CLEANUP: PASS"
} finally {
  if ($proc -and -not $proc.HasExited) { Stop-Process -Id $proc.Id -Force }
}