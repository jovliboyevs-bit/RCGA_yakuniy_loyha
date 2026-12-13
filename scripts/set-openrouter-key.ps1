# Saves the OpenRouter API key into .env, restarts the backend and checks the AI advisor.
# Usage (from the project root):
#   powershell -NoProfile -ExecutionPolicy Bypass -File scripts\set-openrouter-key.ps1
# The key is typed hidden and is never printed.

$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
Set-Location $root
$envFile = Join-Path $root '.env'
$utf8 = New-Object System.Text.UTF8Encoding $false

if (-not (Test-Path $envFile)) {
    Write-Host ".env topilmadi: $envFile" -ForegroundColor Red
    exit 1
}

function Get-EnvValue([string[]]$lines, [string]$name, [string]$default) {
    foreach ($l in $lines) { if ($l.StartsWith("$name=")) { $v = $l.Substring($name.Length + 1); if ($v) { return $v } } }
    return $default
}

function Set-EnvValue([string[]]$lines, [string]$name, [string]$value) {
    $found = $false
    $out = foreach ($l in $lines) {
        if ($l.StartsWith("$name=")) { $found = $true; "$name=$value" } else { $l }
    }
    if (-not $found) { $out = @($out) + "$name=$value" }
    return [string[]]$out
}

Write-Host ''
Write-Host '=== RCGA: OpenRouter API kalitini ulash ===' -ForegroundColor Cyan
Write-Host 'Kalitni https://openrouter.ai/keys sahifasidan oling.'
Write-Host "Kiritgan belgilaringiz ekranda ko'rinmaydi. Tugatgach Enter bosing." -ForegroundColor DarkGray
$secure = Read-Host 'OpenRouter kaliti' -AsSecureString
$bstr = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($secure)
try { $key = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($bstr).Trim() }
finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($bstr) }

if ([string]::IsNullOrWhiteSpace($key)) {
    Write-Host "Kalit kiritilmadi. Hech narsa o'zgarmadi." -ForegroundColor Yellow
    exit 1
}
if ($key -match '\s') {
    Write-Host "Kalit ichida bo'sh joy bor - noto'g'ri nusxalangan bo'lishi mumkin. Hech narsa o'zgarmadi." -ForegroundColor Red
    exit 1
}
if (-not $key.StartsWith('sk-or-')) {
    Write-Host "Diqqat: OpenRouter kalitlari odatda 'sk-or-' bilan boshlanadi. Baribir saqlanadi." -ForegroundColor Yellow
}

$lines = [IO.File]::ReadAllLines($envFile, $utf8)
$currentModel = Get-EnvValue $lines 'OPENROUTER_MODEL' 'google/gemini-3.7-flash'
Write-Host ''
Write-Host "Model: hozir '$currentModel'. Boshqa model uchun openrouter.ai/models dagi id ni yozing,"
Write-Host "o'zgartirmaslik uchun shunchaki Enter bosing."
$model = (Read-Host 'Model').Trim()
if (-not $model) { $model = $currentModel }

$lines = Set-EnvValue $lines 'OPENROUTER_API_KEY' $key
$lines = Set-EnvValue $lines 'OPENROUTER_MODEL' $model
[IO.File]::WriteAllLines($envFile, $lines, $utf8)
$key = $null
Write-Host ''
Write-Host "Kalit .env fayliga saqlandi (model: $model)." -ForegroundColor Green

Write-Host 'Backend qayta ishga tushirilmoqda...' -ForegroundColor Cyan
docker compose up -d backend
if ($LASTEXITCODE -ne 0) {
    Write-Host "docker compose xato berdi. Docker Desktop yoqilganini tekshiring va qayta urinib ko'ring." -ForegroundColor Red
    exit 1
}

$webPort = Get-EnvValue $lines 'WEB_PORT' '3000'
$base = "http://127.0.0.1:$webPort/api/v1"
$ready = $false
for ($i = 0; $i -lt 40; $i++) {
    try {
        $status = Invoke-RestMethod "$base/ai/status" -TimeoutSec 3
        if ($status.has_external_key) { $ready = $true; break }
    } catch { }
    Start-Sleep -Seconds 2
}
if (-not $ready) {
    Write-Host "Backend javob bermadi. Loglar: docker compose logs backend --tail 50" -ForegroundColor Red
    exit 1
}
Write-Host "AI holati: $($status.engine)" -ForegroundColor Green

Write-Host 'Sinov savoli yuborilmoqda (OpenRouter hisobingizdan juda oz kredit sarflanadi)...' -ForegroundColor Cyan
$body = @{ message = "Salom! Bir jumlada o'zingni tanishtir."; language = 'uz' } | ConvertTo-Json -Compress
try {
    $resp = Invoke-WebRequest "$base/ai/chat" -Method Post -UseBasicParsing -TimeoutSec 90 `
        -ContentType 'application/json; charset=utf-8' -Body ([Text.Encoding]::UTF8.GetBytes($body))
    $data = [Text.Encoding]::UTF8.GetString($resp.RawContentStream.ToArray()) | ConvertFrom-Json
} catch {
    Write-Host "Sinov so'rovi bajarilmadi: $($_.Exception.Message)" -ForegroundColor Red
    exit 1
}

if ($data.model_used -like 'OpenRouter*') {
    Write-Host ''
    Write-Host "TAYYOR. Javob berdi: $($data.model_used)" -ForegroundColor Green
    $preview = [string]$data.response
    if ($preview.Length -gt 300) { $preview = $preview.Substring(0, 300) + '...' }
    Write-Host $preview
    Write-Host ''
    Write-Host "Saytdagi chat: http://localhost:$webPort/chat.html"
} else {
    Write-Host ''
    Write-Host "OpenRouter javob bermadi - tizim ichki shablon dvigateliga qaytdi ($($data.model_used))." -ForegroundColor Yellow
    Write-Host "Sabab odatda: kalit noto'g'ri, hisobda kredit yo'q yoki model id xato. Backend xabari:"
    docker compose logs backend --tail 80 | Select-String 'LLM API error' | Select-Object -Last 3
    exit 1
}
