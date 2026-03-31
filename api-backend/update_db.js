const pool = require('./src/config/db');

async function updateDB() {
    try {
        console.log('🔄 Actualizando tabla Direcciones...');
        await pool.query('ALTER TABLE direcciones ADD COLUMN es_principal BOOLEAN DEFAULT FALSE;');
        console.log('✅ Columna es_principal añadida correctamente.');
        process.exit(0);
    } catch (error) {
        if (error.code === 'ER_DUP_FIELDNAME') {
            console.log('⚠️ La columna es_principal ya existe. Omitiendo.');
            process.exit(0);
        } else {
            console.error('❌ Error actualizando Base de Datos:', error.message);
            process.exit(1);
        }
    }
}

updateDB();
