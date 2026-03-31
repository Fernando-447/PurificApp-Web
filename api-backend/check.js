const pool = require('./src/config/db');
const bcrypt = require('bcrypt');

async function run() {
    try {
        const hash = await bcrypt.hash('123456', 10);
        await pool.query("UPDATE usuarios SET email = 'repartidor2@aguasur.com', password = ? WHERE id = 8", [hash]);
        console.log("ACTUALIZADO ID 8 a repartidor2@aguasur.com");
    } catch(e) {
        console.log("Error:", e);
    }
    process.exit(0);
}
run();
