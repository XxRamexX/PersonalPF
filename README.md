# Portfolio Profesional Full Stack 🚀

Aplicación completa de portafolio profesional moderna con diseño estilo ciberseguridad/hacker. Construida con React, Node.js, Express y MySQL.

## 📋 Características

✅ **Frontend Moderno**
- React + Vite para mejor rendimiento
- Tailwind CSS para estilos profesionales
- Framer Motion para animaciones suaves
- Diseño responsive (móvil y escritorio)
- Modo oscuro con efectos neon
- React Router para navegación

✅ **Backend Robusto**
- Node.js + Express.js
- Sequelize ORM para gestión de BD
- JWT para autenticación segura
- bcrypt para encriptación de contraseñas
- Multer para subida de archivos
- CORS habilitado para desarrollo

✅ **Base de Datos MySQL**
- Tablas relacionadas (Admin, Profile, Skills, Certificates, Projects, Testimonials)
- Migraciones automáticas con Sequelize
- Soporte para timestamps

✅ **Funcionalidades**
- Sistema de login seguro
- Panel de administrador privado
- CRUD completo para:
  - Perfil profesional
  - Habilidades/Tecnologías
  - Certificados y diplomas
  - Proyectos y pentesting
  - Testimonios
- Subida de imágenes y PDFs
- Visualización responsive

## 🛠 Tecnologías Utilizadas

### Frontend
- React 18
- Vite
- Tailwind CSS
- Framer Motion
- React Router DOM
- Axios
- React Icons

### Backend
- Node.js
- Express.js
- Sequelize ORM
- JWT (jwt-simple)
- bcrypt
- Multer
- CORS

### Base de Datos
- MySQL

## 📦 Instalación

### Requisitos Previos
- Node.js (v16 o superior)
- npm o yarn
- MySQL (local o remoto)
- Git

### 1. Clonar el Repositorio
\`\`\`bash
git clone [repository-url]
cd my_app
\`\`\`

### 2. Configurar Backend

#### Navegar a la carpeta del servidor
\`\`\`bash
cd server
\`\`\`

#### Instalar dependencias
\`\`\`bash
npm install
\`\`\`

#### Crear archivo .env
Copia \`.env.example\` a \`.env\` y configura:
\`\`\`env
DB_HOST=localhost
DB_PORT=3306
DB_NAME=portfolio_db
DB_USER=root
DB_PASSWORD=tu_contraseña

JWT_SECRET=tu_clave_secreta_muy_larga_y_segura
ADMIN_USERNAME=XxRamexX
ADMIN_PASSWORD=tu_contraseña_segura

NODE_ENV=development
PORT=5000
\`\`\`
Desde la carpeta `server`, ejecuta `npm run admin:reset` para crear o actualizar
el administrador en la base de datos.

#### Crear base de datos MySQL
\`\`\`bash
mysql -u root -p
\`\`\`

En la consola MySQL:
\`\`\`sql
CREATE DATABASE portfolio_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
\`\`\`

#### Iniciar el servidor
El servidor sincronizará automáticamente los modelos con la BD al iniciar.

\`\`\`bash
npm run dev
\`\`\`

El servidor debería estar disponible en: **http://localhost:5000**

### 3. Configurar Frontend

#### Navegar a la carpeta del cliente (en otra terminal)
\`\`\`bash
cd client
\`\`\`

#### Instalar dependencias
\`\`\`bash
npm install
\`\`\`

#### Crear archivo .env
Copia \`.env.example\` a \`.env\`:
\`\`\`env
VITE_API_URL=http://localhost:5000/api
\`\`\`

#### Iniciar el servidor de desarrollo
\`\`\`bash
npm run dev
\`\`\`

La aplicación debería estar disponible en: **https://theyammatos.com**

## 🚀 Uso

### Acceder al Panel de Administración

1. Navega a **https://theyammatos.com/acceso-admin**
2. Usa el usuario `XxRamexX` y la contraseña definida en `server/.env`.
3. Verás el panel de administración donde puedes gestionar todo

### Secciones del Administrador

- **Perfil:** Edita tu información personal, sube foto de perfil y CV
- **Habilidades:** Agrega/edita tecnologías y herramientas
- **Certificados:** Gestiona tus certificados y diplomas
- **Proyectos:** Crea proyectos con imágenes, tecnologías y enlaces
- **Testimonios:** Agrega testimonios de clientes

### Visualizar Portafolio

1. Ve a **https://theyammatos.com**
2. Verás tu portafolio completo con todas las secciones
3. Navega por los diferentes apartados

## 📁 Estructura del Proyecto

\`\`\`
my_app/
├── client/                    # Frontend React
│   ├── src/
│   │   ├── components/       # Componentes reutilizables
│   │   │   ├── admin/       # Componentes del administrador
│   │   │   ├── Navbar.jsx
│   │   │   ├── Footer.jsx
│   │   │   ├── HeroSection.jsx
│   │   │   ├── SkillsSection.jsx
│   │   │   ├── ProjectsSection.jsx
│   │   │   ├── TestimonialsSection.jsx
│   │   │   ├── LoadingSpinner.jsx
│   │   │   └── ProtectedRoute.jsx
│   │   ├── pages/           # Páginas principales
│   │   │   ├── Home.jsx
│   │   │   ├── Login.jsx
│   │   │   └── Admin.jsx
│   │   ├── services/        # Servicios API
│   │   │   ├── apiClient.js
│   │   │   └── apiService.js
│   │   ├── context/         # Contexto de React
│   │   │   └── AuthContext.jsx
│   │   ├── styles/          # Estilos globales
│   │   │   └── index.css
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── index.html
│   ├── vite.config.js
│   ├── tailwind.config.js
│   ├── postcss.config.js
│   ├── package.json
│   └── .env.example
│
├── server/                   # Backend Node.js
│   ├── src/
│   │   ├── models/          # Modelos Sequelize
│   │   │   ├── Admin.js
│   │   │   ├── Profile.js
│   │   │   ├── Skill.js
│   │   │   ├── Certificate.js
│   │   │   ├── Project.js
│   │   │   ├── ProjectComment.js
│   │   │   └── Testimonial.js
│   │   ├── controllers/     # Lógica de negocio
│   │   │   ├── authController.js
│   │   │   ├── profileController.js
│   │   │   ├── skillController.js
│   │   │   ├── certificateController.js
│   │   │   ├── projectController.js
│   │   │   ├── projectCommentController.js
│   │   │   └── testimonialController.js
│   │   ├── routes/          # Rutas API
│   │   │   ├── authRoutes.js
│   │   │   ├── profileRoutes.js
│   │   │   ├── skillRoutes.js
│   │   │   ├── certificateRoutes.js
│   │   │   ├── projectRoutes.js
│   │   │   ├── projectCommentRoutes.js
│   │   │   └── testimonialRoutes.js
│   │   ├── middlewares/     # Middlewares
│   │   │   ├── auth.js
│   │   │   ├── upload.js
│   │   │   └── errorHandler.js
│   │   ├── config/          # Configuraciones
│   │   │   ├── database.js
│   │   │   └── constants.js
│   │   └── server.js        # Archivo principal
│   ├── uploads/             # Carpeta para archivos subidos
│   ├── package.json
│   └── .env.example
│
└── README.md               # Este archivo
\`\`\`

## 🔐 Seguridad

- Contraseñas encriptadas con bcrypt
- JWT para autenticación
- CORS configurado
- Validación de archivos subidos
- Límite de tamaño de archivo
- Rutas protegidas en el backend

## 🎨 Personalización

### Cambiar Credenciales de Admin

En \`.env\` del servidor:
\`\`\`env
ADMIN_USERNAME=tu_usuario
ADMIN_PASSWORD=tu_contraseña_segura
\`\`\`

Luego reinicia el servidor.

### Modificar Colores y Temas

En \`client/tailwind.config.js\` puedes personalizar:
- Colores del tema
- Animaciones
- Efectos glow
- Espaciados

### Agregar Nuevas Secciones

1. Crea un nuevo modelo en \`server/src/models/\`
2. Crea el controller en \`server/src/controllers/\`
3. Crea las rutas en \`server/src/routes/\`
4. Crea el componente React en \`client/src/components/\`
5. Agrega el servicio API en \`client/src/services/apiService.js\`

## 🐛 Solución de Problemas

### Puerto 5000 en uso
\`\`\`bash
# Windows
netstat -ano | findstr :5000

# Mac/Linux
lsof -i :5000
\`\`\`

### Error de conexión a MySQL
- Verifica que MySQL está corriendo
- Revisa credenciales en .env
- Asegúrate de que la BD existe

### Errores de CORS
- Verifica que el frontend está en https://theyammatos.com
- Verifica que el backend está en http://localhost:5000
- Revisa la configuración de CORS en server.js

## 📝 Scripts Disponibles

### Frontend
\`\`\`bash
npm run dev      # Inicia servidor de desarrollo
npm run build    # Compila para producción
npm run preview  # Previsualiza build de producción
\`\`\`

### Backend
\`\`\`bash
npm run dev      # Inicia servidor con nodemon
npm start        # Inicia servidor en modo producción
npm run migrate  # Ejecuta migraciones
\`\`\`

## 🚢 Despliegue en Producción

### Consideraciones

1. Actualiza variables de entorno con valores seguros
2. Cambia JWT_SECRET a una cadena segura y larga
3. Configura una BD MySQL remota o en servidor
4. Usa HTTPS en producción
5. Configura un proxy inverso (Nginx/Apache)
6. Habilita compresión Gzip

### Compilar Frontend
\`\`\`bash
cd client
npm run build
\`\`\`

Sube la carpeta \`dist\` a tu servidor.

### Cloudflare Workers y dominio theyammatos.com

La configuración de Cloudflare despliega el frontend Vite y la API en un solo Worker. D1 guarda el contenido, R2 conserva imágenes y documentos, y un Durable Object distribuye los eventos SSE para que los cambios del administrador aparezcan en la página pública sin recargarla.

#### Preparar Cloudflare una sola vez

1. Confirma que el dominio \`theyammatos.com\` esté activo en Cloudflare y que sus nameservers apunten a Cloudflare.
2. Desde \`server\`, instala las dependencias e inicia sesión:

\`\`\`bash
cd server
npm install
npx wrangler login
\`\`\`

3. Crea D1 y R2. El comando de D1 guarda el ID en \`server/wrangler.jsonc\`; incluye ese cambio al subir el repositorio:

\`\`\`bash
npm run cf:db:create
npm run cf:r2:create
npm run cf:db:migrate:remote
\`\`\`

4. Haz un primer despliegue para crear el Worker y sus rutas de dominio:

\`\`\`bash
npm run cf:deploy
\`\`\`

5. Guarda secretos directamente en Cloudflare. Usa una contraseña de administrador única de al menos 12 caracteres y un secreto JWT aleatorio de al menos 32 caracteres:

\`\`\`bash
npx wrangler secret put JWT_SECRET --config wrangler.jsonc
npx wrangler secret put ADMIN_USERNAME --config wrangler.jsonc
npx wrangler secret put ADMIN_PASSWORD --config wrangler.jsonc
npx wrangler secret put ADMIN_SETUP_TOKEN --config wrangler.jsonc
\`\`\`

6. Crea el administrador inicial una sola vez. La ruta de inicialización requiere el token de configuración y devuelve error después de que ya existe un administrador:

\`\`\`bash
curl.exe -X POST -H "x-admin-setup-token: TU_TOKEN_DE_CONFIGURACION" https://theyammatos.com/api/auth/initialize
\`\`\`

7. Migra el contenido de MySQL y los archivos existentes desde \`server/.env\`:

\`\`\`bash
npm run cf:data:migrate
\`\`\`

Ejecuta esta migración una sola vez sobre una D1 vacía y después de crear el administrador. No migra la cuenta antigua: el administrador nuevo se crea con los secretos de Cloudflare.

#### Despliegues posteriores desde GitHub

El workflow \`.github/workflows/deploy-cloudflare.yml\` compila y publica en cada push a \`main\`. Antes de subir cambios, agrega los secretos \`CLOUDFLARE_API_TOKEN\` y \`CLOUDFLARE_ACCOUNT_ID\` en la configuración del repositorio. El token necesita permisos para desplegar Workers y rutas, ejecutar migraciones D1 y consultar el bucket R2.

#### Desarrollo local con Cloudflare

Copia \`server/.dev.vars.example\` a \`server/.dev.vars\`, reemplaza sus valores por credenciales de prueba y ejecuta:

\`\`\`bash
cd server
npm run cf:dev
\`\`\`

El sitio de prueba queda disponible en \`http://localhost:8787\`. Nunca subas \`.env\`, \`.dev.vars\`, contraseñas ni tokens al repositorio.

## 📚 Documentación API

### Endpoints Principales

**Autenticación:**
- \`POST /api/auth/login\` - Iniciar sesión
- \`POST /api/auth/initialize\` - Crear admin inicial
- \`GET /api/auth/verify\` - Verificar token

**Perfil:**
- \`GET /api/profile\` - Obtener perfil
- \`PUT /api/profile\` - Actualizar perfil
- \`POST /api/profile/picture\` - Subir foto
- \`POST /api/profile/cv\` - Subir CV

**Habilidades:**
- \`GET /api/skills\` - Obtener todas
- \`POST /api/skills\` - Crear (requiere auth)
- \`PUT /api/skills/:id\` - Actualizar (requiere auth)
- \`DELETE /api/skills/:id\` - Eliminar (requiere auth)

**Certificados:**
- \`GET /api/certificates\` - Obtener todos
- \`POST /api/certificates\` - Crear (requiere auth)
- \`PUT /api/certificates/:id\` - Actualizar (requiere auth)
- \`DELETE /api/certificates/:id\` - Eliminar (requiere auth)

**Proyectos:**
- \`GET /api/projects\` - Obtener todos
- \`GET /api/projects/:id\` - Obtener por ID
- \`POST /api/projects\` - Crear (requiere auth)
- \`PUT /api/projects/:id\` - Actualizar (requiere auth)
- \`DELETE /api/projects/:id\` - Eliminar (requiere auth)

**Testimonios:**
- \`GET /api/testimonials\` - Obtener todos
- \`POST /api/testimonials\` - Crear (requiere auth)
- \`PUT /api/testimonials/:id\` - Actualizar (requiere auth)
- \`DELETE /api/testimonials/:id\` - Eliminar (requiere auth)

## 🤝 Contribuir

Las contribuciones son bienvenidas. Por favor:

1. Fork el proyecto
2. Crea una rama para tu feature
3. Haz commit de tus cambios
4. Push a la rama
5. Abre un Pull Request

## 📄 Licencia

Este proyecto está bajo licencia MIT.

## 👨‍💻 Autor

Portfolio Profesional - 2024

## 📞 Soporte

Para reportar bugs o sugerencias, abre un issue en el repositorio.

---

**Hecho con ❤️ y muchas líneas de código**
