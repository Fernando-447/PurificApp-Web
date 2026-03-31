const pool = require('../config/db');

exports.getMisDirecciones = async (req, res) => {
    try {
        const [direcciones] = await pool.query('SELECT * FROM direcciones WHERE usuario_id = ? ORDER BY es_principal DESC, id DESC', [req.user.id]);
        res.json(direcciones);
    } catch (error) {
        res.status(500).json({ message: 'Error de Red intentando cargar tu libreta logística.' });
    }
};

exports.addDireccion = async (req, res) => {
    try {
        // Verificar si es la primera dirección del usuario
        const [existentes] = await pool.query('SELECT id FROM direcciones WHERE usuario_id = ? LIMIT 1', [req.user.id]);
        const esPrincipal = existentes.length === 0 ? 1 : 0;

        const { alias, calle_numero, referencias } = req.body;
        const [result] = await pool.query(
            'INSERT INTO direcciones (usuario_id, alias, calle_numero, referencias, es_principal) VALUES (?, ?, ?, ?, ?)',
            [req.user.id, alias || 'Domicilio Único', calle_numero, referencias || 'Sin referencias añadidas.', esPrincipal]
        );
        res.status(201).json({ message: 'Lugar de entrega confirmado a tu nombre.', id: result.insertId });
    } catch (error) {
        res.status(500).json({ message: 'Falla al cifrar los datos de tu nueva ubicación.' });
    }
};

exports.deleteDireccion = async (req, res) => {
    try {
        await pool.query('DELETE FROM direcciones WHERE id = ? AND usuario_id = ?', [req.params.id, req.user.id]);
        res.json({ message: 'Punto de entrega erradicado de la libreta.' });
    } catch (error) {
        res.status(500).json({ message: 'Falla al eliminar la dirección.' });
    }
};

exports.updateDireccion = async (req, res) => {
    try {
        const { id } = req.params;
        const { alias, calle_numero, referencias } = req.body;
        await pool.query(
            'UPDATE direcciones SET alias = ?, calle_numero = ?, referencias = ? WHERE id = ? AND usuario_id = ?',
            [alias, calle_numero, referencias, id, req.user.id]
        );
        res.json({ message: 'Dirección actualizada correctamente.' });
    } catch (error) {
        res.status(500).json({ message: 'No se pudo actualizar la dirección.' });
    }
};

exports.setPrincipal = async (req, res) => {
    const connection = await pool.getConnection();
    try {
        await connection.beginTransaction();
        const { id } = req.params;
        const usuarioId = req.user.id;

        // Quitar principal a todas y poner a la seleccionada
        await connection.query('UPDATE direcciones SET es_principal = 0 WHERE usuario_id = ?', [usuarioId]);
        await connection.query('UPDATE direcciones SET es_principal = 1 WHERE id = ? AND usuario_id = ?', [id, usuarioId]);
        
        await connection.commit();
        res.json({ message: 'Dirección principal actualizada con éxito.' });
    } catch (error) {
        await connection.rollback();
        res.status(500).json({ message: 'Error marcando la dirección como principal.' });
    } finally {
        connection.release();
    }
};
