@echo off
cls
color 0A
echo.
echo ============================================
echo.  NutriPath Vision - Iniciando...
echo.
echo ============================================
echo.

REM Verificar se npm está instalado
where npm >nul 2>nul
if errorlevel 1 (
    echo [ERRO] npm nao encontrado. Instale Node.js em https://nodejs.org
    pause
    exit /b 1
)

REM Verificar se python está instalado
where python >nul 2>nul
if errorlevel 1 (
    echo [ERRO] Python nao encontrado.
    pause
    exit /b 1
)

echo [OK] Ferramentas necessarias encontradas
echo.

REM Iniciar Backend
echo [INFO] Iniciando Backend Flask na porta 5000...
start cmd /k "cd /d %cd%\backend && python app.py"

REM Esperar um pouco para o backend iniciar
timeout /t 2 /nobreak

REM Iniciar Frontend
echo [INFO] Iniciando Frontend Vite na porta 5173...
start cmd /k "npm run dev"

echo.
echo ================================================
echo [SUCESSO] Ambos os servidores foram iniciados!
echo ================================================
echo.
echo Frontend:  http://localhost:5173
echo Backend:   http://localhost:5000
echo.
echo Pressione qualquer tecla para continuar...
echo.
pause
