@echo off
setlocal EnableExtensions
cd /d "%~dp0"

echo ==========================================
echo   Portfolio - Iniciando (front + back)
echo ==========================================
echo.

where python >nul 2>nul
if errorlevel 1 (
  echo [ERRO] Python nao encontrado no PATH.
  echo Instale o Python 3 e tente novamente.
  pause
  exit /b 1
)

if not exist "backend\.venv\Scripts\python.exe" (
  echo [1/4] Criando ambiente virtual do backend...
  python -m venv "backend\.venv"
  if errorlevel 1 (
    echo [ERRO] Falha ao criar o ambiente virtual.
    pause
    exit /b 1
  )
) else (
  echo [1/4] Ambiente virtual encontrado.
)

echo [2/4] Instalando dependencias do backend...
"backend\.venv\Scripts\python.exe" -m pip install --upgrade pip >nul
"backend\.venv\Scripts\python.exe" -m pip install -r "backend\requirements.txt"
if errorlevel 1 (
  echo [ERRO] Falha ao instalar dependencias.
  pause
  exit /b 1
)

echo [3/4] Iniciando backend (API) na porta 5000...
start "Portfolio Backend (API)" /D "%~dp0backend" cmd /k ".venv\Scripts\python.exe run.py"

echo [4/4] Iniciando frontend na porta 5500...
start "Portfolio Frontend" /D "%~dp0frontend" cmd /k "python -m http.server 5500"

timeout /t 2 /nobreak >nul
start "" "http://127.0.0.1:5500"

echo.
echo ------------------------------------------
echo Projeto iniciado.
echo Backend:  http://127.0.0.1:5000/api/v1/health
echo Frontend: http://127.0.0.1:5500
echo Admin:    http://127.0.0.1:5500/admin.html
echo.
echo Admin local: defina ADMIN_USER e ADMIN_PASSWORD antes de iniciar (padrao: admin / admin123)
echo ------------------------------------------
echo Feche as janelas do backend/frontend para encerrar.
echo.
pause
