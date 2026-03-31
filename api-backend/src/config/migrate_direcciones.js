const pool = require('./db');

async function migrate() {
    try {
        console.log('Aplicando Parche a BD MySQL en Caliente...');
        await pool.query('DROP TABLE IF EXISTS direcciones'); // Por si se abortó antes a medias
        
        await pool.query(`
            CREATE TABLE direcciones (
                id INT AUTO_INCREMENT PRIMARY KEY,
                usuario_id INT NOT NULL,
                alias VARCHAR(50) DEFAULT 'Casa',
                calle_numero VARCHAR(255) NOT NULL,
                referencias TEXT,
                FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE
            )
        `);
        console.log('✅ Tabla `direcciones` acoplada exitosamente al sistema base.');
        process.exit(0);
    } catch (error) {
        console.error('Error inyectando tabla:', error);
        process.exit(1);
    }
}

migrate();
