const pool = require('../config/db');

exports.getMisDirecciones = async (req, res) => {
    try {
        const [direcciones] = await pool.query('SELECT * FROM direcciones WHERE usuario_id = ? ORDER BY id DESC', [req.user.id]);
        res.json(direcciones);
    } catch (error) {
        res.status(500).json({ message: 'Error de Red intentando cargar tu libreta logística.' });
    }
};

exports.addDireccion = async (req, res) => {
    try {
        const { alias, calle_numero, referencias } = req.body;
        const [result] = await pool.query(
            'INSERT INTO direcciones (usuario_id, alias, calle_numero, referencias) VALUES (?, ?, ?, ?)',
            [req.user.id, alias || 'Domicilio Único', calle_numero, referencias || 'Sin referencias añadidas.']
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
        res.status(500).json({ message: 'Falla al eliminar el rastro de la dirección.' });
    }
};
