# 💧 PurificApp - Marketplace B2C & Plataforma Logística SaaS

¡Bienvenido a **PurificApp**! Esta plataforma es una solución integral dividida en dos ecosistemas (Frontend React y Backend Node) diseñada específicamente para la industria de la purificación de agua.

El sistema funciona como un "Marketplace Multitienda". Permite al **SuperAdministrador** alojar diferentes empresas purificadoras dentro del mismo sistema. Cada empresa (Proveedor) tiene su propio espacio aislado con sus empleados vehiculares (Repartidores), sus catálogos, y su propia lista de pedidos asignados. Finalmente, el consumidor final (Cliente) entra a la plataforma y puede comprarle garrafones y artículos a la franquicia de su preferencia a través de una experiencia dinámica tipo de e-commerce.

---

## 🛠️ Tecnologías Base (Stack MERN/PERN variant)

* **Frontend:** React + Vite, JavaScript Vanilla CSS, React Router DOM, Axios.
* **Backend:** Node.js, Express.js.
* **Base de Datos:** MySQL (Gestión directa de SQL mediante el driver `mysql2`).
* **Seguridad:** JSON Web Tokens (JWT) para sesiones, Encriptación Bcrypt para contraseñas.
* **Integraciones:** Notificaciones transaccionales vía Email (Nodemailer).

---

## 📁 Estructura del Proyecto

El código está dividido intencionalmente para la estrategia de escalado en Nube:

```bash
📦 PurificApp-Web
 ┣ 📂 api-backend        # Motor de Node.js (Servidor Lógico)
 ┃ ┣ 📂 src              # Controladores, Middleware, Lógica Auth
 ┃ ┣ 📜 .env             # !IMPORTANTE: Tienes que crear tus variables de entorno aquí
 ┃ ┣ 📜 init_db.js       # Constructor automático de Tablas
 ┃ ┗ 📜 seed.js          # Inyector Maestro de Datos de Prueba
 ┃
 ┗ 📂 web-frontend       # Portal de Clientes y Dashboards React
   ┣ 📂 public           # Assets Estáticos (Ej. Favicon de gota)
   ┣ 📂 src              # Catálogo, Rutas, Vistas, Autenticación. Vite Configuration.
   ┗ 📜 package.json     # Scripts "dev", "build" y "start: serve -s dist"
```

---

## 🚀 Guía de Instalación para Desarrollo Local

Para correr todo el ecosistema en tu máquina (`localhost`), deberás abrir **dos terminales separadas** e iniciar cada carpeta por su cuenta:

### 1. Preparar la Base de Datos y Backend (Terminal 1)
Entra en la carpeta matriz de la API:
```bash
cd api-backend
npm install
```

Crea un archivo local `.env` igualándote a esta estructura:
```env
PORT=3000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=tu_contraseña_de_local_db
DB_NAME=purificapp_web
JWT_SECRET=tu_secreto_magico_123
SMTP_USER=tucorreo@gmail.com
SMTP_PASS=tu_app_password_de_google
```

Luego construye la base de datos y llénala de datos semilla:
```bash
node src/config/init_db.js
node src/config/seed.js
nom run dev
```
*(Si usas MySQL local, mantendrás `http://localhost:3000` activo).*

### 2. Arrancar el Cliente (Terminal 2)
Ve a la carpeta del Frontend:
```bash
cd web-frontend
npm install
```
Asegúrate de que en `src/services/api.js` la URL maestra de Axios esté apuntando al Backend de tu Terminal 1:
```javascript
baseURL: 'http://localhost:3000/api'
```

Arranca el servidor de diseño:
```bash
npm run dev
```
Entra a la página web amarilla que te suelte Vite (por ejemplo: `http://localhost:5173`).

---

## 🧪 Datos Inyectados de Prueba (Semilla Activa)

Si ejecutaste el script `seed.js`, estos serán los usuarios con los que podrás testear las distintas vistas de poder:

| Rol  | Correo Reservado | Contraseña Universal | Acceso |
| :--- | :--- | :--- | :--- |
| **👑 Superadmin** | `superadmin@purificapp.com` | `superadmin123`  | Módulo Maestro / Creación SaaS |
| **🏪 Proveedor** | `juan@aguapura.com` | `proveedor123`  | Administrador Manantiales |
| **🏪 Proveedor** | `maria@losmanantiales.com` | `proveedor2_123` | Administrador Agua Sur |
| **🚚 Repartidor** | `repartidor_sur@aguapura.com` | `repartidor123`  | Panel Chofer Sur |
| **🚚 Repartidor** | `repartidor_norte@...` | `repartidor123`  | Panel Chofer Norte |
| **👤 Cliente** | `cliente@purificapp.com` | `cliente123`  | Menú E-Commerce B2C |

---

## ☁️ Producción Global
El proyecto está 100% optimizado para la nube. Puedes desplegar este SaaS masivo gratuitamente utilizando la configuración dual **Railway** (Para Servidor + MySQL) que explicamos a detalle en el archivo interno `DEPLOYMENT_GUIDE.md`.

---

## 📄 Licencia

© 2026 Vega Negrete Fernando. Todos los derechos reservados.

Proyecto académico desarrollado en la UTNG. El código fuente es privado y no se permite su uso, distribución o modificación sin autorización del autor.