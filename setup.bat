@echo off
echo ========================================
echo Finanzas App - Instalacion Rapida
echo ========================================
echo.

REM Verificar Node.js
where node >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo Error: Node.js no esta instalado.
    echo Por favor, instala Node.js desde https://nodejs.org/
    pause
    exit /b 1
)

echo Node.js version:
node --version
echo npm version:
npm --version
echo.

REM Instalar dependencias
echo Instalando dependencias...
call npm install

REM Crear archivo .env si no existe
if not exist .env (
    echo Creando archivo .env...
    copy .env.example .env
)

REM Inicializar base de datos
echo.
echo Inicializando base de datos...
call npm run init-db

echo.
echo ========================================
echo Instalacion completada!
echo ========================================
echo.
echo Para iniciar el servidor, ejecuta:
echo   npm start
echo.
echo Luego abre tu navegador en:
echo   http://localhost:3000
echo.
pause
