const pool = require('../config/db');

exports.createOrder = async (req, res) => {
    const connection = await pool.getConnection();
    try {
        await connection.beginTransaction();
        const { direccion_entrega, purificadora_id, carrito } = req.body; 
        const usuario_id = req.user.id; 

        if (!carrito || carrito.length === 0 || !purificadora_id) {
            await connection.rollback();
            return res.status(400).json({ message: 'Error Lógico: Carrito vacío o Sucursal Origen desconocida.' });
        }

        let total = 0;
        const detalles = [];

        for (const item of carrito) {
            // Bloqueo Selectivo: "FOR UPDATE" impide que dos personas compren los últimos 5 garrafones al mismo milisegundo (Race Condition)
            const [productos] = await connection.query('SELECT precio, stock FROM productos WHERE id = ? AND purificadora_id = ? FOR UPDATE', [item.producto_id, purificadora_id]);
            
            if (productos.length === 0) {
                await connection.rollback();
                return res.status(400).json({ message: `Fraude Detectado: Producto #${item.producto_id} no pertenece al menú de esta franquicia.` });
            }
            
            // Impedimos que compren más allá de la Capacidad Real Activa del negocio (Des-bastecimiento)
            if (productos[0].stock < item.cantidad) {
                await connection.rollback();
                return res.status(400).json({ message: `Inventario Agotado: Únicamente nos quedan ${productos[0].stock} unidades disponibles del producto solicitado.` });
            }

            const precioUnitario = Number(productos[0].precio);
            total += (precioUnitario * item.cantidad);
            detalles.push({ producto_id: item.producto_id, cantidad: item.cantidad, precio_unitario: precioUnitario });
        }

        // Insertar Maestro Principal
        const [resultPedido] = await connection.query(
            `INSERT INTO pedidos (usuario_id, purificadora_id, estado, total, direccion_entrega) VALUES (?, ?, 'PENDIENTE', ?, ?)`,
            [usuario_id, purificadora_id, total, direccion_entrega]
        );
        const nuevoId = resultPedido.insertId;

        // Registrar Detalles y Descuento Binario Físico de Existencias Simultáneamente
        for (const det of detalles) {
             await connection.query(
                `INSERT INTO pedido_detalles (pedido_id, producto_id, cantidad, precio_unitario) VALUES (?, ?, ?, ?)`,
                [nuevoId, det.producto_id, det.cantidad, det.precio_unitario]
             );
             // *NUEVO*: Restar matemáticamente las existencias de la purificadora (Level SaaS Complejo)
             await connection.query(
                 `UPDATE productos SET stock = stock - ? WHERE id = ?`,
                 [det.cantidad, det.producto_id]
             );
        }

        // Confirmamos y sellamos base de datos
        await connection.commit();
        res.status(201).json({ message: 'El pedido fue confirmado. Las existencias han sido reservadas localmente.', pedidoId: nuevoId, total: total });
    } catch (error) {
        await connection.rollback();
        console.error('Error Cripto/SaaS:', error);
        res.status(500).json({ message: 'Motor de procesamiento temporalmente ocupado o Colisión de bases de datos.' });
    } finally {
        connection.release();
    }
};

// Panel INTELIGENTE. Extrae los pedidos pero filtrados por "Qué Franquicia Eres"
exports.getAllOrders = async (req, res) => {
    try {
        const { rol, purificadora_id } = req.user;
        let query = `
            SELECT p.*, u.nombre AS cliente_nombre, 
            (SELECT nombre FROM usuarios WHERE id = p.repartidor_id) AS repartidor_nombre
            FROM pedidos p JOIN usuarios u ON p.usuario_id = u.id 
        `;
        let params = [];

        if (rol === 'PROVEEDOR' || rol === 'REPARTIDOR') {
            query += ' WHERE p.purificadora_id = ? ORDER BY p.created_at DESC';
            params.push(purificadora_id); // Filtro Muro Invisible
        } else if (rol === 'SUPERADMIN') {
            query += ' ORDER BY p.created_at DESC'; 
        } else {
             return res.status(403).json({ message: 'Solo personal logístico.' });
        }

        const [pedidos] = await pool.query(query, params);
        res.json(pedidos);
    } catch (error) {
        res.status(500).json({ message: 'BD Offline.' });
    }
};

exports.getMyOrders = async (req, res) => {
    try {
        const usuario_id = req.user.id;
        const [pedidos] = await pool.query(`
            SELECT p.*, pu.nombre as purificadora_nombre 
            FROM pedidos p 
            JOIN purificadoras pu ON p.purificadora_id = pu.id 
            WHERE p.usuario_id = ? ORDER BY p.created_at DESC`, 
            [usuario_id]
        );
        res.json(pedidos);
    } catch (error) {
        res.status(500).json({ message: 'Error de Red' });
    }
};

exports.assignDriver = async (req, res) => {
    try {
        const { id } = req.params;
        const { repartidor_id } = req.body;
        await pool.query("UPDATE pedidos SET repartidor_id = ?, estado = 'ASIGNADO' WHERE id = ?", [repartidor_id, id]);
        res.json({ message: 'Entregado a Rutas.' });
    } catch (error) {
        res.status(500).json({ message: 'Falla al entregar.' });
    }
};

exports.updateStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { estado } = req.body;
        await pool.query('UPDATE pedidos SET estado = ? WHERE id = ?', [estado, id]);
        res.json({ message: `Tracking Update: ${estado}` });
    } catch (error) {
        res.status(500).json({ message: 'Falla al confirmar recepción.' });
    }
};

// ==========================
// NUEVO: MOTOR DE EDICIÓN
// ==========================
exports.getOrderDetails = async (req, res) => {
    try {
        const [detalles] = await pool.query(`
            SELECT pd.*, p.nombre 
            FROM pedido_detalles pd 
            JOIN productos p ON pd.producto_id = p.id 
            WHERE pd.pedido_id = ?
        `, [req.params.id]);
        res.json(detalles);
    } catch (err) {
        res.status(500).json({ message: 'Error cargando desglose.' });
    }
}

exports.updateOrderItems = async (req, res) => {
    const connection = await pool.getConnection();
    try {
        await connection.beginTransaction();
        const pedidoId = req.params.id;
        const { nuevoCarrito } = req.body; // Array: [{producto_id, cantidad}]
        const purificadora_id = req.user.purificadora_id;

        // Validar propiedad del ticket
        const [pedidos] = await connection.query('SELECT purificadora_id, estado FROM pedidos WHERE id = ? FOR UPDATE', [pedidoId]);
        if(pedidos.length === 0 || pedidos[0].purificadora_id !== purificadora_id) {
            await connection.rollback();
            return res.status(403).json({ message: 'Ticket inaccesible.' });
        }
        if(pedidos[0].estado === 'ENTREGADO' || pedidos[0].estado === 'CANCELADO') {
            await connection.rollback();
            return res.status(400).json({ message: 'Pedidos finalizados no admiten alteraciones.' });
        }

        // 1. REVERSIÓN: Devolver existencias virtuales al almacén
        const [viejosDetalles] = await connection.query('SELECT producto_id, cantidad FROM pedido_detalles WHERE pedido_id = ? FOR UPDATE', [pedidoId]);
        for (const viejo of viejosDetalles) {
             await connection.query('UPDATE productos SET stock = stock + ? WHERE id = ?', [viejo.cantidad, viejo.producto_id]);
        }
        await connection.query('DELETE FROM pedido_detalles WHERE pedido_id = ?', [pedidoId]);

        // 2. CÁLCULO Y RESERVA DE NUEVA MERCANCÍA
        let nuevoTotal = 0;
        const detallesNuevos = [];

        for (const item of nuevoCarrito) {
            const [productos] = await connection.query('SELECT precio, stock FROM productos WHERE id = ? AND purificadora_id = ? FOR UPDATE', [item.producto_id, purificadora_id]);
            if (productos.length === 0) throw new Error(`Fraude: Producto #${item.producto_id} no pertenece al catálogo activo.`);
            if (productos[0].stock < item.cantidad) throw new Error(`Stock Insuficiente (Máximo ${productos[0].stock} en almacén)`);

            const precioUnitario = Number(productos[0].precio);
            nuevoTotal += (precioUnitario * item.cantidad);
            detallesNuevos.push({ producto_id: item.producto_id, cantidad: item.cantidad, precio_unitario: precioUnitario });
        }

        // 3. INYECCIÓN BANCARIA Y LOGÍSTICA
        for (const det of detallesNuevos) {
            await connection.query('INSERT INTO pedido_detalles (pedido_id, producto_id, cantidad, precio_unitario) VALUES (?, ?, ?, ?)', [pedidoId, det.producto_id, det.cantidad, det.precio_unitario]);
            await connection.query('UPDATE productos SET stock = stock - ? WHERE id = ?', [det.cantidad, det.producto_id]);
        }
        await connection.query('UPDATE pedidos SET total = ? WHERE id = ?', [nuevoTotal, pedidoId]);

        await connection.commit();
        res.json({ message: 'Factura y Almacén Re-Calculados con Éxito.', total: nuevoTotal });
    } catch (error) {
        await connection.rollback();
        res.status(400).json({ message: error.message || 'Error en modificación de ticket.' });
    } finally {
        connection.release();
    }
};
