const pool = require('../config/db');

exports.getAll = async (req, res) => {
    try {
        const [purificadoras] = await pool.query(`
            SELECT p.id, p.nombre, p.descripcion, p.direccion, p.telefono, u.nombre as dueno 
            FROM purificadoras p 
            JOIN usuarios u ON p.proveedor_id = u.id 
            WHERE p.estatus = 'ACTIVO'
        `);
        res.json(purificadoras);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Error interno conectando a las franquicias SaaS.' });
    }
};
