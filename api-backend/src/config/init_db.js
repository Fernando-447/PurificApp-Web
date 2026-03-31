const pool = require('./db');

async function initializeDB() {
    try {
        console.log('🏗️ Iniciando creación de la base de datos SaaS (Marketplace)...');
        const connection = await pool.getConnection();

        // 1. Eliminar tablas viejas de la Fase 3 (El orden importa por las llaves foráneas)
        await connection.query('DROP TABLE IF EXISTS pedido_detalles');
        await connection.query('DROP TABLE IF EXISTS pedidos');
        await connection.query('DROP TABLE IF EXISTS productos');
        await connection.query('ALTER TABLE usuarios DROP FOREIGN KEY fk_usuario_purificadora').catch(()=> {}); // Prevenir error en primera vuelta
        await connection.query('DROP TABLE IF EXISTS purificadoras');
        await connection.query('DROP TABLE IF EXISTS usuarios');

        // 2. Tabla Usuarios (Nuevos Roles Múltiples)
        await connection.query(`
            CREATE TABLE usuarios (
                id INT AUTO_INCREMENT PRIMARY KEY,
                nombre VARCHAR(100) NOT NULL,
                email VARCHAR(100) UNIQUE NOT NULL,
                password VARCHAR(255) NOT NULL,
                rol ENUM('SUPERADMIN', 'PROVEEDOR', 'REPARTIDOR', 'CLIENTE') DEFAULT 'CLIENTE',
                purificadora_id INT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);

        // 3. Tabla Purificadoras (Negocios independientes de cada cliente tuyo)
        await connection.query(`
            CREATE TABLE purificadoras (
                id INT AUTO_INCREMENT PRIMARY KEY,
                nombre VARCHAR(150) NOT NULL,
                descripcion TEXT,
                direccion VARCHAR(255),
                telefono VARCHAR(20),
                proveedor_id INT NOT NULL,
                estatus ENUM('ACTIVO', 'INACTIVO') DEFAULT 'ACTIVO',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (proveedor_id) REFERENCES usuarios(id) ON DELETE CASCADE
            )
        `);

        // Conectamos a los usuarios y repartidores con la purificadora para la que trabajan
        await connection.query(`
            ALTER TABLE usuarios 
            ADD CONSTRAINT fk_usuario_purificadora 
            FOREIGN KEY (purificadora_id) REFERENCES purificadoras(id) ON DELETE SET NULL
        `);

        // 4. Tabla Productos (Atados 100% a una purificadora individual)
        await connection.query(`
            CREATE TABLE productos (
                id INT AUTO_INCREMENT PRIMARY KEY,
                purificadora_id INT NOT NULL,
                nombre VARCHAR(100) NOT NULL,
                descripcion TEXT,
                precio DECIMAL(10, 2) NOT NULL,
                stock INT DEFAULT 0,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (purificadora_id) REFERENCES purificadoras(id) ON DELETE CASCADE
            )
        `);

        // 5. Tabla Pedidos (El cliente pide a 1 Purificadora, y 1 Repartidor lo atiende)
        await connection.query(`
            CREATE TABLE pedidos (
                id INT AUTO_INCREMENT PRIMARY KEY,
                usuario_id INT NOT NULL,
                purificadora_id INT NOT NULL,
                repartidor_id INT NULL,
                estado ENUM('PENDIENTE', 'ASIGNADO', 'EN_CAMINO', 'ENTREGADO', 'CANCELADO') DEFAULT 'PENDIENTE',
                total DECIMAL(10, 2) NOT NULL,
                direccion_entrega VARCHAR(255) NOT NULL,
                latitud DECIMAL(10, 8),
                longitud DECIMAL(11, 8),
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE,
                FOREIGN KEY (purificadora_id) REFERENCES purificadoras(id) ON DELETE CASCADE,
                FOREIGN KEY (repartidor_id) REFERENCES usuarios(id) ON DELETE SET NULL
            )
        `);

        // 6. Detalles del pedido (Igual que antes)
        await connection.query(`
            CREATE TABLE pedido_detalles (
                id INT AUTO_INCREMENT PRIMARY KEY,
                pedido_id INT NOT NULL,
                producto_id INT NOT NULL,
                cantidad INT NOT NULL,
                precio_unitario DECIMAL(10, 2) NOT NULL,
                FOREIGN KEY (pedido_id) REFERENCES pedidos(id) ON DELETE CASCADE,
                FOREIGN KEY (producto_id) REFERENCES productos(id) ON DELETE CASCADE
            )
        `);

        console.log('✅ ¡Base de Datos SaaS (Multi-sucursal) Creada Exitosamente!');
        connection.release();
        process.exit(0);
    } catch (error) {
        console.error('❌ Error inicializando base de datos SaaS:', error);
        process.exit(1);
    }
}

initializeDB();
