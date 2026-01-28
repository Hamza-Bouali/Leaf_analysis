$ErrorActionPreference = 'Stop'

$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$python = 'python'
$port = 8001
$uvicornArgs = "-m uvicorn app:app --host 0.0.0.0 --port $port"

Write-Host 'Starting FastAPI with Uvicorn...'
Start-Process -FilePath $python -ArgumentList $uvicornArgs -WorkingDirectory $root

Start-Sleep -Seconds 2

$ngrokExe = Join-Path $root 'ngrok\ngrok.exe'
if (-not (Test-Path $ngrokExe)) {
    throw "ngrok not found at $ngrokExe"
}

Write-Host 'Starting ngrok tunnel...'
Start-Process -FilePath $ngrokExe -ArgumentList 'start coffee-api' -WorkingDirectory $root

Write-Host 'Done. Check the ngrok dashboard or https://popular-light-ocelot.ngrok-free.app/health.'
