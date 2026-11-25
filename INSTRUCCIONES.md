# 📖 INSTRUCCIONES DE INSTALACIÓN Y USO

## ⚡ INICIO RÁPIDO (5 MINUTOS)

### Paso 1: Crear la Base de Datos MySQL

1. Abre MySQL Workbench o ejecuta:
```bash
mysql -u root -p
```

2. Copia y pega esto:
```sql
CREATE DATABASE portfolio_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

3. Presiona Enter

### Paso 2: Instalar y Configurar el Backend

1. Abre una terminal en la carpeta `server`:
```bash
cd server
```

2. Instala las dependencias:
```bash
npm install
```

3. Crea un archivo `.env` basado en `.env.example`:
```
DB_HOST=localhost
DB_PORT=3306
DB_NAME=portfolio_db
DB_USER=root
DB_PASSWORD=tu_contraseña_mysql

JWT_SECRET=una_clave_muy_larga_y_segura_12345678901234567890
ADMIN_USERNAME=XxRamexX
ADMIN_PASSWORD=tu_contraseña_segura

NODE_ENV=development
PORT=5000
```

4. Inicia el servidor:
```bash
npm run dev
```

Deberías ver: ✅ Database connection established

### Paso 3: Instalar y Configurar el Frontend

1. Abre OTRA terminal en la carpeta `client`:
```bash
cd client
```

2. Instala las dependencias:
```bash
npm install
```

3. Crea un archivo `.env` basado en `.env.example`:
```
VITE_API_URL=http://localhost:5000/api
```

4. Inicia el servidor:
```bash
npm run dev
```

### Paso 4: ¡Listo! 🎉

- **Frontend:** https://theyammatos.com
- **Backend:** http://localhost:5000
- **Panel Admin:** https://theyammatos.com/acceso-admin

**Credenciales del administrador:**
- Usuario: `XxRamexX`
- Contraseña: la definida en `server/.env`

---

## 📋 ESTRUCTURA DEL PROYECTO

```
my_app/
├── 📁 client/                 ← FRONTEND (React + Vite)
│   ├── src/
│   │   ├── components/       ← Componentes reutilizables
│   │   │   ├── admin/       ← Panel de administrador
│   │   │   │   ├── AdminProfile.jsx
│   │   │   │   ├── AdminSkills.jsx
│   │   │   │   ├── AdminCertificates.jsx
│   │   │   │   ├── AdminProjects.jsx
│   │   │   │   └── AdminTestimonials.jsx
│   │   │   ├── Navbar.jsx
│   │   │   ├── Footer.jsx
│   │   │   ├── HeroSection.jsx
│   │   │   ├── SkillsSection.jsx
│   │   │   ├── ProjectsSection.jsx
│   │   │   ├── TestimonialsSection.jsx
│   │   │   └── ProtectedRoute.jsx
│   │   ├── pages/           ← Páginas principales
│   │   │   ├── Home.jsx
│   │   │   ├── Login.jsx
│   │   │   └── Admin.jsx
│   │   ├── services/        ← Conexión con API
│   │   │   ├── apiClient.js
│   │   │   └── apiService.js
│   │   ├── context/         ← Estado global
│   │   │   └── AuthContext.jsx
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── package.json
│
├── 📁 server/                 ← BACKEND (Node.js + Express)
│   ├── src/
│   │   ├── models/          ← Modelos de BD (Sequelize)
│   │   │   ├── Admin.js
│   │   │   ├── Profile.js
│   │   │   ├── Skill.js
│   │   │   ├── Certificate.js
│   │   │   ├── Project.js
│   │   │   ├── ProjectComment.js
│   │   │   └── Testimonial.js
│   │   ├── controllers/     ← Lógica de negocio
│   │   │   ├── authController.js
│   │   │   ├── profileController.js
│   │   │   ├── skillController.js
│   │   │   ├── certificateController.js
│   │   │   ├── projectController.js
│   │   │   └── testimonialController.js
│   │   ├── routes/          ← Rutas API
│   │   │   ├── authRoutes.js
│   │   │   ├── profileRoutes.js
│   │   │   ├── skillRoutes.js
│   │   │   ├── certificateRoutes.js
│   │   │   ├── projectRoutes.js
│   │   │   └── testimonialRoutes.js
│   │   ├── middlewares/     ← Funciones intermedias
│   │   │   ├── auth.js      ← JWT
│   │   │   ├── upload.js    ← Subida de archivos
│   │   │   └── errorHandler.js
│   │   ├── config/          ← Configuraciones
│   │   │   ├── database.js
│   │   │   └── constants.js
│   │   └── server.js        ← Archivo principal
│   ├── uploads/             ← Archivos subidos
│   └── package.json
│
├── README.md                 ← Documentación completa
├── INSTRUCCIONES.md         ← Este archivo
├── start-dev.bat            ← Script para Windows
├── start-dev.sh             ← Script para Mac/Linux
└── setup-database.sql       ← Script SQL
```

---

## 🎯 FUNCIONALIDADES PRINCIPALES

### 📌 Sección Pública (Home)

✅ **Héroe Section**
- Foto de perfil
- Nombre profesional
- Título y descripción
- Botones CTA

✅ **About (Sobre mí)**
- Información personal
- Datos de contacto
- Enlaces sociales

✅ **Skills (Habilidades)**
- Grid de tecnologías
- Cards con efectos hover
- Categorías

✅ **Projects (Proyectos)**
- Cards de proyectos
- Imagen de portada
- Tecnologías usadas
- Enlaces a GitHub y Demo

✅ **Certificates (Certificados)**
- Descarga de PDFs
- Información detallada
- Diseño moderno

✅ **Testimonials (Testimonios)**
- Cards animadas
- Rating/Calificación
- Foto del autor

### 🔐 Panel de Administrador (Admin)

Acceso en: **https://theyammatos.com/acceso-admin**

#### 👤 Perfil
- Subir foto de perfil
- Editar información personal
- Subir CV en PDF
- Actualizar redes sociales

#### 🛠 Habilidades
- ➕ Crear nuevas habilidades
- ✏️ Editar existentes
- 🗑️ Eliminar
- 📊 Categorías (Frontend, Backend, Database, Tools, Security)

#### 📜 Certificados
- ➕ Crear con archivo PDF
- ✏️ Editar información
- 📥 Subir nuevos certificados
- 🗑️ Eliminar

#### 💼 Proyectos
- ➕ Crear con imagen
- ✏️ Editar detalles
- 📊 Agregar tecnologías
- 🎬 URLs de video
- 🏴‍☠️ Marcar como Pentesting
- 🗑️ Eliminar

#### 💬 Testimonios
- ➕ Crear nuevo
- 📸 Subir foto autor
- ⭐ Rating (1-5 estrellas)
- ✏️ Editar
- 🗑️ Eliminar

---

## 🔑 CREDENCIALES DEL ADMINISTRADOR

Configura estas variables en `server/.env` antes de inicializar el administrador:
```env
ADMIN_USERNAME=XxRamexX
ADMIN_PASSWORD=tu_contraseña_segura
```
Desde la carpeta `server`, ejecuta `npm run admin:reset` para crear o actualizar
el administrador en la base de datos configurada.

---

## 🌐 ESTRUCTURA DE CARPETAS IMPORTANTE

### Frontend (`client/src/`)

```
src/
├── components/          ← Todos los componentes reutilizables
├── components/admin/    ← Componentes del panel admin
├── pages/              ← Páginas principales (Home, Login, Admin)
├── services/           ← API calls
├── context/            ← AuthContext para estado global
├── styles/             ← CSS global
├── App.jsx             ← Componente principal
└── main.jsx            ← Entry point
```

### Backend (`server/src/`)

```
src/
├── models/             ← Definiciones de tablas BD
├── controllers/        ← Lógica de rutas
├── routes/             ← Definición de endpoints
├── middlewares/        ← Auth, upload, errores
├── config/             ← DB, constantes
└── server.js           ← Servidor Express
```

---

## 🚀 COMANDOS ÚTILES

### Backend
```bash
cd server

# Instalar dependencias
npm install

# Desarrollo con auto-reload
npm run dev

# Producción
npm start

# Revisar salud del servidor
curl http://localhost:5000/api/health
```

### Frontend
```bash
cd client

# Instalar dependencias
npm install

# Desarrollo con hot-reload
npm run dev

# Compilar para producción
npm run build

# Previsualizar build
npm run preview
```

---

## 🐛 SOLUCIÓN DE PROBLEMAS

### ❌ "Cannot connect to database"

1. Verifica que MySQL está corriendo:
   - Windows: Services > MySQL
   - Mac: System Preferences > MySQL
   - Linux: `sudo systemctl start mysql`

2. Verifica credenciales en `.env` del servidor

3. Crea la base de datos:
```sql
CREATE DATABASE portfolio_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

### ❌ "Port 3000 already in use"

```bash
# Windows
netstat -ano | findstr :3000
taskkill /PID <PID> /F

# Mac/Linux
lsof -i :3000
kill -9 <PID>
```

### ❌ "CORS error"

- Verifica que backend está en http://localhost:5000
- Verifica que frontend está en https://theyammatos.com
- El proxy en `vite.config.js` debería manejar esto automáticamente

### ❌ "JWT error"

1. Revisa que JWT_SECRET está en `.env` del servidor
2. Limpia localStorage del navegador:
   - F12 > Application > Local Storage > Clear All
3. Intenta login nuevamente

### ❌ "Cannot find module"

```bash
# En la carpeta que tiene error:
npm install

# O reinstala todo:
rm -rf node_modules package-lock.json
npm install
```

---

## 📝 VARIABLES DE ENTORNO

### Backend (server/.env)

| Variable | Valor | Descripción |
|----------|-------|-------------|
| `DB_HOST` | localhost | Host de MySQL |
| `DB_PORT` | 3306 | Puerto de MySQL |
| `DB_NAME` | portfolio_db | Nombre de BD |
| `DB_USER` | root | Usuario MySQL |
| `DB_PASSWORD` | - | Contraseña MySQL |
| `JWT_SECRET` | - | Clave secreta JWT |
| `ADMIN_USERNAME` | XxRamexX | Usuario admin |
| `ADMIN_PASSWORD` | Configúrala en `server/.env` | Contraseña admin |
| `NODE_ENV` | development | Modo ejecución |
| `PORT` | 5000 | Puerto servidor |

### Frontend (client/.env)

| Variable | Valor | Descripción |
|----------|-------|-------------|
| `VITE_API_URL` | http://localhost:5000/api | URL de API |

---

## 🎨 PERSONALIZACIÓN

### Cambiar Colores

En `client/tailwind.config.js`:
```javascript
colors: {
  cyber: {
    50: '#f0fdff',
    // ... más colores
  }
}
```

### Cambiar Tipografía

En `client/src/styles/index.css`:
```css
body {
  font-family: 'Tu fuente aquí', sans-serif;
}
```

### Cambiar Logo

En `client/src/components/Navbar.jsx`:
```jsx
<h2 className="text-2xl font-bold neon-text">Tu Logo</h2>
```

---

## 📤 SUBIDA DE ARCHIVOS

### Rutas de Subida

- **Imágenes:** `server/uploads/` 
- **PDFs:** `server/uploads/`
- **Videos:** `server/uploads/`

### Límite de Tamaño

- Por defecto: 50 MB
- Editar en `server/src/config/constants.js`:
```javascript
export const MAX_FILE_SIZE = 52428800; // 50MB
```

### Tipos Permitidos

```javascript
ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/gif', 'image/webp']
ALLOWED_PDF_TYPES = ['application/pdf']
ALLOWED_VIDEO_TYPES = ['video/mp4', 'video/webm']
```

---

## 🔐 SEGURIDAD

✅ **Implementado:**
- JWT para autenticación
- bcrypt para encriptación de contraseñas
- CORS configurado
- Validación de archivos
- Límite de tamaño
- Rutas protegidas

⚠️ **Para Producción:**
1. Usa HTTPS
2. Cambia JWT_SECRET a valor seguro
3. Cambia ADMIN_PASSWORD
4. Usa BD remota
5. Habilita rate limiting
6. Configura Helmet.js

---

## 🚢 DESPLIEGUE A PRODUCCIÓN

### Opción 1: Heroku

```bash
# Backend
cd server
heroku create tu-app-backend
git push heroku main

# Frontend
cd client
npm run build
# Subir carpeta 'dist' a Vercel o Netlify
```

### Opción 2: VPS (Vultr, Digital Ocean)

```bash
# Compilar frontend
cd client
npm run build

# Subir carpeta 'dist' a servidor
scp -r dist/ user@server:/var/www/portfolio

# Backend
npm install --production
npm start
```

---

## 📞 SOPORTE Y AYUDA

1. **Revisar README.md** - Documentación completa
2. **Revisar logs** - Terminal del servidor
3. **Limpiar cache** - F12 > Network > Disable cache
4. **Reinstalar** - `rm -rf node_modules && npm install`

---

## ✅ CHECKLIST FINAL

- [ ] Node.js instalado (v16+)
- [ ] MySQL instalado y corriendo
- [ ] Base de datos creada
- [ ] Backend `.env` configurado
- [ ] Frontend `.env` configurado
- [ ] Backend instalado y corriendo
- [ ] Frontend instalado y corriendo
- [ ] Puede acceder a https://theyammatos.com
- [ ] Panel admin funciona en /acceso-admin
- [ ] Puede crear/editar contenido

¡Si todo está ✅, ¡felicidades! 🎉 Tu portafolio está listo.

---

**Hecho con ❤️ | 2024**
