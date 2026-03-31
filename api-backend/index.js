require('dotenv').config();
const express = require('express');
const cors = require('cors');

// Importar rutas de nuestra API
const authRoutes = require('./src/routes/authRoutes');

const app = express();
const PORT = process.env.PORT || 3000;

// Middlewares globales
app.use(cors());
app.use(express.json()); // Permite procesar JSON en el req.body

// -------------- RUTAS DE LA API --------------

// 1. Autenticación (Login / Registro / JWT)
app.use('/api/auth', authRoutes);

// 2. Usuarios (CRUD Protegido)
const userRoutes = require('./src/routes/userRoutes');
app.use('/api/users', userRoutes);

// 3. Catálogo de Productos
const productRoutes = require('./src/routes/productRoutes');
app.use('/api/products', productRoutes);

// 4. Franquicias SaaS
const purificadoraRoutes = require('./src/routes/purificadoraRoutes');
app.use('/api/purificadoras', purificadoraRoutes);

// 5. Carrito y Pedidos (Logística central)
const orderRoutes = require('./src/routes/orderRoutes');
app.use('/api/orders', orderRoutes);

// 6. Configuración de Libreta de Direcciones (Perfiles de usuario)
const direccionRoutes = require('./src/routes/direccionRoutes');
app.use('/api/direcciones', direccionRoutes);

// 7. Panel Maestro Omnipotente (SuperAdmin)
const adminRoutes = require('./src/routes/adminRoutes');
app.use('/api/admin', adminRoutes);

// ---------------------------------------------

// Ruta base (Healthcheck)
app.get('/', (req, res) => {
    res.json({ message: 'Bienvenido a la API de PurificApp Web', status: 'OK' });
});

// Levantar el servidor
app.listen(PORT, () => {
    console.log(`🚀 Servidor ejecutándose en http://localhost:${PORT}`);
});
