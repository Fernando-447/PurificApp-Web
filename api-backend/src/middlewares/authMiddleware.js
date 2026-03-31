const jwt = require('jsonwebtoken');

// Intercepta peticiones para comprobar pases de seguridad JWT
exports.verifyToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) return res.status(403).json({ message: 'Acceso Denegado: No se detectó un Token JWT de sesión.' });

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secreto_temporal');
        req.user = decoded; 
        next(); 
    } catch (error) {
        return res.status(401).json({ message: 'Sesión inválida o expirada.' });
    }
};

// Middleware: Acceso Empresarial (Proveedores, Repartidores y el dueño de la App)
exports.isStaff = (req, res, next) => {
    if (req.user && ['SUPERADMIN', 'PROVEEDOR', 'REPARTIDOR'].includes(req.user.rol)) {
        next();
    } else {
        res.status(403).json({ message: 'Uso Exclusivo: Requiere nivel Operativo o Gerencial.' });
    }
};

// Middleware: El dueño de toda la plataforma
exports.isSuperAdmin = (req, res, next) => {
    if (req.user && req.user.rol === 'SUPERADMIN') {
        next();
    } else {
        res.status(403).json({ message: 'Solo la raíz administradora del SaaS tiene llave maestra para esto.' });
    }
};
