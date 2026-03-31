const pool = require('../config/db');

// (READ) Catálogo (Filtrado por tienda / purificadora)
exports.getAllProducts = async (req, res) => {
    try {
        let query = 'SELECT * FROM productos';
        let params = [];
        
        // Si el cliente envía la ID de la purificadora, le damos solo esos.
        if (req.query.purificadora_id) {
             query += ' WHERE purificadora_id = ?';
             params.push(req.query.purificadora_id);
        }
        
        const [productos] = await pool.query(query, params);
        res.json(productos);
    } catch (error) {
        res.status(500).json({ message: 'Error de Red intentando cargar el Catálogo SaaS.' });
    }
};

// (CREATE) Proveedor: Subir producto limitadamente a SU propia tienda
exports.createProduct = async (req, res) => {
    try {
        const { nombre, descripcion, precio, stock } = req.body;
        const purificadora_id = req.user.purificadora_id; // Viene del JWT
        let tiendaFinalId = purificadora_id;

        if (req.user.rol === 'SUPERADMIN') {
             tiendaFinalId = req.body.purificadora_id; // El master puede inyectar en cualquier lado
        }

        if(!tiendaFinalId) {
             return res.status(400).json({ message: 'Violación de Seguridad: El usuario no está afiliado a una sucursal física.' });
        }

        const [result] = await pool.query(
            'INSERT INTO productos (purificadora_id, nombre, descripcion, precio, stock) VALUES (?, ?, ?, ?, ?)',
            [tiendaFinalId, nombre, descripcion, precio, stock]
        );
        res.status(201).json({ message: 'Producto publicado en línea.', id: result.insertId });
    } catch (error) {
        res.status(500).json({ message: 'Error interno subiendo el producto al mercado.' });
    }
};

exports.getProductById = async (req, res) => {
    try {
        const [productos] = await pool.query('SELECT * FROM productos WHERE id = ?', [req.params.id]);
        if (productos.length === 0) return res.status(404).json({ message: 'No encontrado' });
        res.json(productos[0]);
    } catch (error) {
        res.status(500).json({ message: 'Error en el servidor.' });
    }
};

// ... Rutas UPDATE/DELETE omitidas para este refactor temporal
exports.updateProduct = async (req, res) => {
    try {
        const { nombre, descripcion, precio, stock } = req.body;
        const productId = req.params.id;
        const purificadora_id = req.user.purificadora_id;

        let queryValidator = 'SELECT id FROM productos WHERE id = ?';
        let paramsValidator = [productId];
        if (req.user.rol !== 'SUPERADMIN') {
            queryValidator += ' AND purificadora_id = ?';
            paramsValidator.push(purificadora_id);
        }

        const [valid] = await pool.query(queryValidator, paramsValidator);
        if (valid.length === 0) return res.status(403).json({ message: 'No tienes permiso o el producto no existe en tu inventario.' });

        await pool.query(
            'UPDATE productos SET nombre = ?, descripcion = ?, precio = ?, stock = ? WHERE id = ?',
            [nombre, descripcion, precio, stock, productId]
        );
        res.json({ message: 'Inventario actualizado exitosamente.' });
    } catch (error) {
        res.status(500).json({ message: 'Error interno o de permisos.' });
    }
}

exports.deleteProduct = async (req, res) => {
    try {
        const productId = req.params.id;
        const purificadora_id = req.user.purificadora_id;

        let queryValidator = 'SELECT id FROM productos WHERE id = ?';
        let paramsValidator = [productId];
        if (req.user.rol !== 'SUPERADMIN') {
            queryValidator += ' AND purificadora_id = ?';
            paramsValidator.push(purificadora_id);
        }

        const [valid] = await pool.query(queryValidator, paramsValidator);
        if (valid.length === 0) return res.status(403).json({ message: 'No tienes permiso para borrar esto.' });

        await pool.query('DELETE FROM productos WHERE id = ?', [productId]);
        res.json({ message: 'Producto eliminado del catálogo corporativo.' });
    } catch (error) {
        res.status(500).json({ message: 'Error interno en borrado. Puede que el producto esté asociado a un pedido activo.' });
    }
};
