# Script para iniciar el proyecto en desarrollo

## Windows (CMD)
echo Iniciando Backend...
cd server
npm install
copy .env.example .env
start npm run dev

echo.
echo Esperando 3 segundos antes de iniciar Frontend...
timeout /t 3

echo Iniciando Frontend...
cd ../client
npm install
copy .env.example .env
start npm run dev

echo.
echo ✅ Backend corriendo en: http://localhost:5000
echo ✅ Frontend corriendo en: http://localhost:3000
echo.
echo 📝 Configura ADMIN_USERNAME y ADMIN_PASSWORD en server\.env
