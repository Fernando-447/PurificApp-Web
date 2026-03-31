const pool = require('../config/db');
const bcrypt = require('bcrypt');

exports.crearFranquicia = async (req, res) => {
    const connection = await pool.getConnection();
    try {
        await connection.beginTransaction();
        const { nombre_sucursal, direccion, latitud, longitud, 
                nombre_dueno, email_dueno, password_dueno } = req.body;

        // 1. Alta Geográfica de la Purificadora en la Red
        const [resPuri] = await connection.query(
            'INSERT INTO purificadoras (nombre, direccion, latitud, longitud) VALUES (?, ?, ?, ?)',
            [nombre_sucursal, direccion, latitud || 0, longitud || 0]
        );
        const purificadora_id = resPuri.insertId;

        // 2. Alta Criptográfica del Inversor (Dueño / PROVEEDOR)
        const salt = await bcrypt.genSalt(10);
        const hash = await bcrypt.hash(password_dueno, salt);

        await connection.query(
            "INSERT INTO usuarios (nombre, email, password, rol, purificadora_id) VALUES (?, ?, ?, 'PROVEEDOR', ?)",
            [nombre_dueno, email_dueno, hash, purificadora_id]
        );

        // Si ambas operaciones viven, se sellan permanentemente
        await connection.commit();
        res.status(201).json({ message: 'Franquicia instaurada. El dueño ya puede acceder al panel logístico.' });
    } catch (error) {
        await connection.rollback();
        if(error.code === 'ER_DUP_ENTRY') return res.status(400).json({ message: 'Operación denegada. Ese correo electrónico ya le pertenece a otro Inversor.' });
        res.status(500).json({ message: 'Falla del motor de aprovisionamiento SaaS.' });
    } finally {
        connection.release();
    }
};

exports.obtenerPadron = async (req, res) => {
    try {
        const [usuarios] = await pool.query(`
            SELECT u.id, u.nombre, u.email, u.rol, p.nombre as sucursal, u.created_at 
            FROM usuarios u 
            LEFT JOIN purificadoras p ON u.purificadora_id = p.id
            ORDER BY u.id DESC
        `);
        res.json(usuarios);
    } catch(err) { res.status(500).json({ message: 'Error de Red' }); }
};

exports.eliminarUsuario = async (req, res) => {
    try {
        // En sistemas Reales, al borrar un usuario asociado a pedidos, falla por Foreign Keys (Protección de Integridad)
        await pool.query('DELETE FROM usuarios WHERE id = ?', [req.params.id]);
        res.json({ message: 'Identidad Digital Suprimida de PurificApp.' });
    } catch(error) { 
        res.status(500).json({ message: 'No se puede borrar. Posiblemente tenga operaciones financieras amarradas a su ID.' }); 
    }
};

// ================= FASE 12 =================

exports.actualizarUsuario = async (req, res) => {
    try {
        const { nombre, email, rol, password } = req.body;
        
        // Si el SuperAdmin tecleó una contraseña, encriptarla y sobreescribir el Hash
        if (password && password.trim() !== '') {
            const bcrypt = require('bcrypt'); // Llamamos al motor de cifrado
            const salt = await bcrypt.genSalt(10);
            const hash = await bcrypt.hash(password, salt);
            
            await pool.query(
                'UPDATE usuarios SET nombre = ?, email = ?, rol = ?, password = ? WHERE id = ?',
                [nombre, email, rol, hash, req.params.id]
            );
        } else {
            // Si lo dejó en blanco, conservamos la antigua
            await pool.query(
                'UPDATE usuarios SET nombre = ?, email = ?, rol = ? WHERE id = ?',
                [nombre, email, rol, req.params.id]
            );
        }
        res.json({ message: 'Datos universales o contraseñas re-escritas exitosamente.' });
    } catch(error) {
        res.status(500).json({ message: 'Error de motor al actualizar credenciales.' });
    }
};

exports.actualizarFranquicia = async (req, res) => {
    try {
        const { nombre, direccion, latitud, longitud } = req.body;
        await pool.query(
            'UPDATE purificadoras SET nombre = ?, direccion = ?, latitud = ?, longitud = ? WHERE id = ?',
            [nombre, direccion, latitud || 0, longitud || 0, req.params.id]
        );
        res.json({ message: 'Ubicación y parámetros de Sucursal alterados permanentemente.' });
    } catch(e) {
        res.status(500).json({ message: 'Error de escritura MySQL al modificar sucursal.' });
    }
};

exports.obtenerFranquicias = async (req, res) => {
    try {
        const [franquicias] = await pool.query('SELECT * FROM purificadoras ORDER BY id DESC');
        res.json(franquicias);
    } catch(error) {
        res.status(500).json({ message: 'Error al listar las corporaciones.' });
    }
};

exports.obtenerDetalleFranquicia = async (req, res) => {
    try {
        const { id } = req.params;
        // 1. Datos físicos
        const [franq] = await pool.query('SELECT * FROM purificadoras WHERE id = ?', [id]);
        if(franq.length === 0) return res.status(404).json({ message: 'La franquicia no existe.' });
        
        // 2. Inversores y Choferes
        const [duenos] = await pool.query("SELECT id, nombre, email FROM usuarios WHERE purificadora_id = ? AND rol = 'PROVEEDOR'", [id]);
        const [repartidores] = await pool.query("SELECT id, nombre, email FROM usuarios WHERE purificadora_id = ? AND rol = 'REPARTIDOR'", [id]);
        
        // 3. Stock e Inventario Físico Actual
        const [productos] = await pool.query("SELECT * FROM productos WHERE purificadora_id = ?", [id]);

        res.json({
            franquicia: franq[0],
            dueno: duenos[0] || null,
            repartidores,
            productos
        });
    } catch (error) {
        res.status(500).json({ message: 'Falla al extraer la inteligencia logística de la franquicia.' });
    }
};
