const bcrypt = require('bcrypt');
const pool = require('../config/db');

// (READ) Para SuperAdmins
exports.getAllUsers = async (req, res) => {
    try {
        const [users] = await pool.query('SELECT id, nombre, email, rol, telefono, created_at FROM usuarios');
        res.json(users);
    } catch (error) {
        res.status(500).json({ message: 'Error retrieving users' });
    }
};

exports.getUserById = async (req, res) => {
    try {
        const [users] = await pool.query('SELECT id, nombre, email, rol, telefono FROM usuarios WHERE id = ?', [req.params.id]);
        if (users.length === 0) return res.status(404).json({ message: 'User not found' });
        res.json(users[0]);
    } catch (error) {
        res.status(500).json({ message: 'Error retrieving user' });
    }
};

exports.updateUser = async (req, res) => { res.status(501).json({}); }
exports.deleteUser = async (req, res) => { res.status(501).json({}); }

// (READ) Listar Empleados Logísticos para un Dueño de Franquicia Específico
exports.getMisRepartidores = async (req, res) => {
    try {
        const purif = req.user.purificadora_id;
        const [reps] = await pool.query("SELECT id, nombre, email, created_at FROM usuarios WHERE rol = 'REPARTIDOR' AND purificadora_id = ?", [purif]);
        res.json(reps);
    } catch(err) {
        res.status(500).json({ message: 'Error BD.' });
    }
};

// (CREATE) Módulo RRHH: Emplear Chofer Logístico para mi Sucursal
exports.createRepartidor = async (req, res) => {
    try {
        const { nombre, email, password } = req.body;
        const purif = req.user.purificadora_id;

        if (!purif) return res.status(403).json({ message: 'Permiso Denegado: Tienes que afiliarte a una franquicia para contratar personal físico.' });

        const salt = await bcrypt.genSalt(10);
        const hash = await bcrypt.hash(password, salt);

        await pool.query(
            "INSERT INTO usuarios (nombre, email, password, rol, purificadora_id) VALUES (?, ?, ?, 'REPARTIDOR', ?)",
            [nombre, email, hash, purif]
        );
        res.status(201).json({ message: 'El empleado está contratado. Ya puede usar su cuenta para recibir rutas de pedidos.' });
    } catch (error) {
        if(error.code === 'ER_DUP_ENTRY') return res.status(400).json({ message: 'El sistema falló porque ese correo electrónico ya está afiliado a otro negocio.' });
        res.status(500).json({ message: 'Error de Servidor o Base de datos Interna.' });
    }
};

// ================= FASE 14 =================

// (UPDATE) Módulo RRHH: Editar credenciales de un empleado local
exports.updateRepartidor = async (req, res) => {
    try {
        const { nombre, email, password } = req.body;
        const purifId = req.user.purificadora_id; // JWT Seguro
        const repId = req.params.id;
        
        // Blindaje: El SQL asegura que este chofer pertenezca a la matriz actual (`purificadora_id = ?`)
        if(password && password.trim() !== '') {
            const salt = await bcrypt.genSalt(10);
            const hash = await bcrypt.hash(password, salt);
            await pool.query("UPDATE usuarios SET nombre = ?, email = ?, password = ? WHERE id = ? AND purificadora_id = ? AND rol = 'REPARTIDOR'", [nombre, email, hash, repId, purifId]);
        } else {
            await pool.query("UPDATE usuarios SET nombre = ?, email = ? WHERE id = ? AND purificadora_id = ? AND rol = 'REPARTIDOR'", [nombre, email, repId, purifId]);
        }
        res.json({ message: 'Archivos empresariales de tu Motorista actualizados exitosamente.' });
    } catch(e) { res.status(500).json({ message: 'Falla local al sobrescribir parámetros del chofer.' }); }
};

// (DELETE) Módulo RRHH: Despido de Motorista
exports.deleteRepartidor = async (req, res) => {
    try {
        const purifId = req.user.purificadora_id;
        // Igual que arriba, MySQL corrobora su contrato primero
        await pool.query("DELETE FROM usuarios WHERE id = ? AND purificadora_id = ? AND rol = 'REPARTIDOR'", [req.params.id, purifId]);
        res.json({ message: 'Contrato rescindido. El usuario ya no cuenta con acceso logístico global.' });
    } catch(e) { res.status(500).json({ message: 'Operación denegada. El motorista aún mantiene inventario/rutas incompletas que exigen su UID.' }); }
};

// (UPDATE) Módulo Universal: "Mi Cuenta"
exports.updateMe = async (req, res) => {
    try {
        const { nombre, email, password } = req.body;
        const userId = req.user.id; // Firmado por su propio JWT activo
        
        if (password && password.trim() !== '') {
            const salt = await bcrypt.genSalt(10);
            const hash = await bcrypt.hash(password, salt);
            await pool.query('UPDATE usuarios SET nombre = ?, email = ?, password = ? WHERE id = ?', [nombre, email, hash, userId]);
        } else {
            await pool.query('UPDATE usuarios SET nombre = ?, email = ? WHERE id = ?', [nombre, email, userId]);
        }
        // No cerramos sesión al cambiar sus datos, le pedimos reinicio para actualizar el UI
        res.json({ message: 'Identidad Digital Guardada. Vuelve a iniciar sesión para visualizar todos los cambios masivos.' });
    } catch(e) { res.status(500).json({ message: 'Hubo una saturación. No pudimos guardar tus ajustes.' }); }
};
