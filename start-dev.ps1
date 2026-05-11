# NutriPath Vision - Script de Inicialização

Write-Host "🌿 NutriPath Vision" -ForegroundColor Green
Write-Host "===================" -ForegroundColor Green
Write-Host ""
Write-Host "Iniciando Frontend + Backend..." -ForegroundColor Cyan
Write-Host ""

# Verificar se npm está instalado
if (-not (Get-Command npm -ErrorAction SilentlyContinue)) {
    Write-Host "❌ npm não encontrado. Instale Node.js em https://nodejs.org" -ForegroundColor Red
    exit 1
}

# Verificar se python está instalado
if (-not (Get-Command python -ErrorAction SilentlyContinue)) {
    Write-Host "❌ Python não encontrado." -ForegroundColor Red
    exit 1
}

Write-Host "✅ Ferramentas necessárias encontradas" -ForegroundColor Green
Write-Host ""

# Iniciar Backend em background
Write-Host "🚀 Iniciando Backend Flask na porta 5000..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd backend; python app.py" -WindowStyle Normal

Start-Sleep -Seconds 2

# Iniciar Frontend em background
Write-Host "🚀 Iniciando Frontend Vite na porta 5173..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "npm run dev" -WindowStyle Normal

Write-Host ""
Write-Host "✨ Tudo pronto!" -ForegroundColor Green
Write-Host ""
Write-Host "📱 Frontend:  http://localhost:5173" -ForegroundColor Cyan
Write-Host "🔧 Backend:   http://localhost:5000" -ForegroundColor Cyan
Write-Host ""
Write-Host "Pressione Ctrl+C para encerrar" -ForegroundColor Gray
