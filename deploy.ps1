# ==============================================================================
# TechKilla AI Automation Agency - Deployment Script (PowerShell)
# ==============================================================================

Write-Host "==================================================================" -ForegroundColor Cyan
Write-Host "         TECHKILLA AI - PRODUCTION DEPLOYMENT & STARTUP           " -ForegroundColor Cyan
Write-Host "==================================================================" -ForegroundColor Cyan

$scriptRoot = Split-Path -Parent $MyInvocation.MyCommand.Definition

# 1. Check or Generate .env
$envPath = Join-Path $scriptRoot ".env"
$envExamplePath = Join-Path $scriptRoot ".env.example"

if (-not (Test-Path $envPath)) {
    if (Test-Path $envExamplePath) {
        Write-Host "==> Generating fresh .env from template..." -ForegroundColor Yellow
        Copy-Item $envExamplePath $envPath
        Write-Host "✓ .env created successfully." -ForegroundColor Green
    }
}

# 2. Check Node.js
if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
    Write-Host "Error: Node.js is not installed or not in PATH." -ForegroundColor Red
    Exit 1
}

Write-Host "==> Node.js version: $(node -v)" -ForegroundColor Green

# 3. Install backend dependencies
$backendDir = Join-Path $scriptRoot "backend"
Set-Location $backendDir

if (-not (Test-Path "node_modules")) {
    Write-Host "==> Installing backend dependencies..." -ForegroundColor Yellow
    npm install
}

# 4. Run automated tests
Write-Host "==> Running automated test verification..." -ForegroundColor Yellow
npm test

# 5. Start TechKilla Server
Write-Host "`n🚀 Starting TechKilla Backend Engine on http://localhost:5000..." -ForegroundColor Green
Write-Host "Press Ctrl+C to stop.`n" -ForegroundColor Gray

npm start
