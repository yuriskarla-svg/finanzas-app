#!/bin/bash

echo "========================================"
echo "Finanzas App - Instalacion Rapida"
echo "========================================"
echo ""

# Verificar Node.js
if ! command -v node &> /dev/null; then
    echo "Error: Node.js no esta instalado."
    echo "Por favor, instala Node.js desde https://nodejs.org/"
    exit 1
fi

echo "Node.js version: $(node --version)"
echo "npm version: $(npm --version)"
echo ""

# Instalar dependencias
echo "Instalando dependencias..."
npm install

# Crear archivo .env si no existe
if [ ! -f .env ]; then
    echo "Creando archivo .env..."
    cp .env.example .env
fi

# Inicializar base de datos
echo ""
echo "Inicializando base de datos..."
npm run init-db

echo ""
echo "========================================"
echo "Instalacion completada!"
echo "========================================"
echo ""
echo "Para iniciar el servidor, ejecuta:"
echo "  npm start"
echo ""
echo "Luego abre tu navegador en:"
echo "  http://localhost:3000"
echo ""
