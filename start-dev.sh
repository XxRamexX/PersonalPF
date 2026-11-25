#!/bin/bash

# Script para iniciar el proyecto en desarrollo (Mac/Linux)

echo "🚀 Iniciando Portfolio Profesional..."
echo ""

# Verificar si Node.js está instalado
if ! command -v node &> /dev/null; then
    echo "❌ Node.js no está instalado. Por favor instálalo desde https://nodejs.org/"
    exit 1
fi

# Verificar si MySQL está disponible
if ! command -v mysql &> /dev/null; then
    echo "⚠️  MySQL CLI no encontrado. Asegúrate de que MySQL esté corriendo."
fi

# Iniciar Backend en background
echo "📦 Instalando dependencias del Backend..."
cd server
npm install

if [ ! -f .env ]; then
    echo "📝 Creando archivo .env del Backend..."
    cp .env.example .env
    echo "⚠️  Por favor edita server/.env con tu configuración de MySQL"
fi

echo "🚀 Iniciando Backend en puerto 5000..."
npm run dev &
BACKEND_PID=$!

sleep 3

# Iniciar Frontend
echo ""
echo "📦 Instalando dependencias del Frontend..."
cd ../client
npm install

if [ ! -f .env ]; then
    echo "📝 Creando archivo .env del Frontend..."
    cp .env.example .env
fi

echo "🚀 Iniciando Frontend en puerto 3000..."
npm run dev &
FRONTEND_PID=$!

echo ""
echo "✅ Proyecto iniciado correctamente!"
echo ""
echo "🌐 URLs disponibles:"
echo "   Frontend:  http://localhost:3000"
echo "   Backend:   http://localhost:5000"
echo "   API:       http://localhost:5000/api"
echo ""
echo "📝 Configura ADMIN_USERNAME y ADMIN_PASSWORD en server/.env"
echo ""
echo "⏹️  Para detener ambos servidores, presiona Ctrl+C"
echo ""

# Mantener el script corriendo
wait $BACKEND_PID $FRONTEND_PID
