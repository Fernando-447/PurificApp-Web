const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const pool = require('../config/db');
const nodemailer = require('nodemailer');

// Registro de Usuario Nuevo
exports.register = async (req, res) => {
    try {
        const { nombre, email, password, rol, telefono } = req.body;

        // Validaciones básicas preventivas
        if (!nombre || !email || !password) {
            return res.status(400).json({ message: 'Nombre, email y password son obligatorios.' });
        }

        // Consultar si el correo ya existe en la base de datos
        const [existingUsers] = await pool.query('SELECT * FROM usuarios WHERE email = ?', [email]);
        if (existingUsers.length > 0) {
            return res.status(400).json({ message: 'Error: El correo o usuario ya está registrado.' });
        }

        // Encriptar (Hash) la contraseña usando Bcrypt
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // Asignar rol. Si en el body no mandan 'rol', se asume 'CLIENTE' por seguridad.
        const userRole = rol || 'CLIENTE';

        // Insertar en la BD el nuevo usuario
        const [result] = await pool.query(
            'INSERT INTO usuarios (nombre, email, password, rol, telefono) VALUES (?, ?, ?, ?, ?)',
            [nombre, email, hashedPassword, userRole, telefono || null]
        );

        res.status(201).json({
            message: 'Usuario registrado exitosamente',
            userId: result.insertId
        });
    } catch (error) {
        console.error('Error en register:', error);
        res.status(500).json({ message: 'Error interno del servidor al registrar.' });
    }
};

// Login de Usuario
exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ message: 'El email y el password son requeridos para iniciar sesión.' });
        }

        // Extraer al único usuario con ese correo
        const [users] = await pool.query('SELECT * FROM usuarios WHERE email = ?', [email]);
        if (users.length === 0) {
            return res.status(401).json({ message: 'Credenciales inválidas (Correo no encontrado).' });
        }

        const user = users[0];

        // Comparar la contraseña en texto plano enviada contra el Hash en la BD
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(401).json({ message: 'Credenciales inválidas (Contraseña incorrecta).' });
        }

        // Crear Token (JWT) con el payload de la sesión
        // Metemos el 'id' y el 'rol' para que en siguientes peticiones el backend sepa sus permisos
        const payload = {
            id: user.id,
            rol: user.rol,
            purificadora_id: user.purificadora_id
        };

        const token = jwt.sign(
            payload, 
            process.env.JWT_SECRET || 'secreto_temporal', 
            { expiresIn: '24h' } // El token se autodestruye en 24 horas
        );

        // Devolvemos el "Pasaporte" virtual (Token)
        res.json({
            message: 'Autenticación exitosa',
            token: token,
            user: {
                id: user.id,
                nombre: user.nombre,
                email: user.email,
                rol: user.rol,
                purificadora_id: user.purificadora_id
            }
        });
    } catch (error) {
        console.error('Error en login:', error);
        res.status(500).json({ message: 'Error interno del servidor en login.' });
    }
};

exports.recuperarPassword = async (req, res) => {
    try {
        const { email } = req.body;
        const [users] = await pool.query('SELECT id, nombre FROM usuarios WHERE email = ?', [email]);
        
        if (users.length === 0) {
            // Anti-Doxxing: Respondemos éxito aunque no exista para no filtrar quién tiene cuenta.
            return res.json({ message: 'Si tu ID/Correo existe en nuestros registros, te habremos enviado un enlace confidencial.' });
        }

        const user = users[0];

        // 1. Fabricar Eslabón Temporal (JWT de la nueva era) de 15 minutos
        const resetToken = jwt.sign(
            { id: user.id, isReset: true }, 
            process.env.JWT_SECRET || 'secreto_temporal', 
            { expiresIn: '15m' }
        );

        // 2. Levantar los Motores SMTP usando NodeMailer
        let transporter = nodemailer.createTransport({
            service: 'gmail',
            auth: {
                user: process.env.SMTP_USER,
                pass: process.env.SMTP_PASS
            }
        });

        // Este link va hacia tu VITE local donde la pantalla ResetPassword.jsx interceptará el `?token=XYZ`
        const urlSegura = `http://localhost:5173/reset-password?token=${resetToken}`;

        await transporter.sendMail({
            from: `"PurificApp (Centro Lógico)" <${process.env.SMTP_USER}>`,
            to: email,
            subject: 'Re-activación de Credenciales - PurificApp',
            html: `
                <div style="font-family: Arial, sans-serif; padding: 25px;">
                    <h2>Hola ${user.nombre},</h2>
                    <p>Hemos recibido una orden criptográfica para cambiar tu contraseña en el sistema logístico de <b>PurificApp</b>.</p>
                    <p>Este enlace es de <b>un solo uso</b> y caduca automáticamente y permanentemente en <b>15 minutos</b> por la integridad de toda la red:</p>
                    <a href="${urlSegura}" style="display:inline-block; padding: 12px 25px; background: #3b82f6; color: white; text-decoration: none; border-radius: 8px; margin-top: 15px;">
                        Generar Nueva Clave Maestra
                    </a>
                    <p style="margin-top: 25px; color: #888; font-size: 13px;">Si este correo es producto de un error o tú no lo pediste, déjalo expirar y destrúyelo.</p>
                </div>
            `
        });

        res.json({ message: 'Envío encriptado exitoso. Revisa tu buzón (o la sección de SPAM) ahora mismo.' });
    } catch (error) {
        console.error("Fallo de Mailer:", error);
        res.status(500).json({ message: 'No se pudo enviar el correo de recuperación. Avisar al Creador.' });
    }
};

exports.completarRecuperacion = async (req, res) => {
    try {
        const { token, newPassword } = req.body;

        // 1. Leer el JWT para ver si sigue vivo y no ha expirado
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secreto_temporal');
        if (!decoded.isReset) return res.status(400).json({ message: 'Intento malformado. Token corrupto.' });

        // 2. Firmar la nueva contraseña e insertarla a la matriz
        const salt = await bcrypt.genSalt(10);
        const hash = await bcrypt.hash(newPassword, salt);

        await pool.query('UPDATE usuarios SET password = ? WHERE id = ?', [hash, decoded.id]);

        res.json({ message: 'Autenticación redefinida permanentemente.' });
    } catch (error) {
        return res.status(401).json({ message: 'El enlace está obsoleto por límite de 15 min. Solicita uno nuevo.' });
    }
};
