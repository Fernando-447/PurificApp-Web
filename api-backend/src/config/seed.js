const pool = require('./db');
const bcrypt = require('bcrypt');

async function seed() {
    try {
        console.log('🌱 Iniciando Sembrado de Datos del Marketplace SaaS...');
        
        const salt = await bcrypt.genSalt(10);
        const hashSuper = await bcrypt.hash('superadmin123', salt);
        const hashProvee = await bcrypt.hash('proveedor123', salt);
        const hashProvee2 = await bcrypt.hash('proveedor2_123', salt);
        const hashRepa = await bcrypt.hash('repartidor123', salt);
        const hashCli = await bcrypt.hash('cliente123', salt);

        // 1. Insertar el SUPER ADMIN y a los PROVEEDORES
        // Desactivamos provisionalmente las Restricciones de Clave Foránea para Sembrar con ID controlados
        await pool.query('SET FOREIGN_KEY_CHECKS = 0');

        await pool.query(`INSERT INTO usuarios (id, email, nombre, password, rol) VALUES 
            (1, 'superadmin@purificapp.com', 'Fernando (Super Creador)', ?, 'SUPERADMIN'),
            (2, 'juan@aguapura.com', 'Juan Pérez (Dueño Tienda A)', ?, 'PROVEEDOR'),
            (3, 'maria@losmanantiales.com', 'María (Dueña Tienda B)', ?, 'PROVEEDOR'),
            (4, 'cliente@purificapp.com', 'Carlos Cliente Universal', ?, 'CLIENTE')
        `, [hashSuper, hashProvee, hashProvee2, hashCli]);

        // 2. Insertar PURIFICADORAS (Cada una amarrada a un dueño)
        await pool.query(`INSERT INTO purificadoras (id, nombre, descripcion, direccion, telefono, proveedor_id) VALUES 
            (1, 'Agua Pura Sur', 'La mejor agua del sur, purificación con ozono y envases relucientes.', 'Av. Sur 123', '555-1234', 2),
            (2, 'Manantiales Premium', 'Agua de de la montaña, filtrada en casa y altamente alcalina.', 'Calle Norte 45', '555-9876', 3)
        `);

        // 3. Vincular REPARTIDORES a las de las purificadoras
        await pool.query(`INSERT INTO usuarios (id, email, nombre, password, rol, purificadora_id) VALUES 
            (5, 'repartidor_sur@aguapura.com', 'Repartidor Sur 1', ?, 'REPARTIDOR', 1),
            (6, 'repartidor_norte@losmanantiales.com', 'Repartidor Norte 1', ?, 'REPARTIDOR', 2)
        `, [hashRepa, hashRepa]);

        // 4. Actualizar dueños conectándoles su propia tienda también
        await pool.query('UPDATE usuarios SET purificadora_id = 1 WHERE id = 2');
        await pool.query('UPDATE usuarios SET purificadora_id = 2 WHERE id = 3');

        // 5. Insertar Productos EXCLUSIVOS de la Purificadora 1 (Agua Pura Sur)
        await pool.query(`INSERT INTO productos (purificadora_id, nombre, descripcion, precio, stock) VALUES 
            (1, 'Garrafón Ozono 20L', 'Agua por ozono.', 18.00, 500),
            (1, 'Agua 1L Deportiva', 'Botella deportiva azul.', 10.00, 200)
        `);

        // Insertar Productos EXCLUSIVOS de la Purificadora 2 (Manantiales Premium)
        await pool.query(`INSERT INTO productos (purificadora_id, nombre, descripcion, precio, stock) VALUES 
            (2, 'Garrafón Alcalino 20L', 'Agua Alcalina PH 9 (De etiqueta dorada).', 35.00, 200),
            (2, 'Sello garantía UV', 'Sello de calor con etiqueta UV', 5.00, 1000)
        `);

        // Reactivar restricciones de FK
        await pool.query('SET FOREIGN_KEY_CHECKS = 1');

        console.log('✅ Base de datos SaaS montada. Tienes 2 purificadoras independientes en tu plataforma.');
        process.exit(0);
    } catch (error) {
        console.error('❌ Error al poblar la base de datos:', error);
        process.exit(1);
    }
}

seed();
