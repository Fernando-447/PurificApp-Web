const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { verifyToken, isSuperAdmin } = require('../middlewares/authMiddleware');

// Triple verificación: Token válido, Extracción de Rol, Match exacto con SUPERADMIN
router.use(verifyToken, isSuperAdmin);

// Músculos de Omnipotencia
router.post('/franquicia', adminController.crearFranquicia);
router.get('/padron', adminController.obtenerPadron);
router.delete('/usuario/:id', adminController.eliminarUsuario);
router.put('/usuario/:id', adminController.actualizarUsuario);

// Músculos de Supervisión (Panóptico SaaS)
router.get('/franquicias', adminController.obtenerFranquicias);
router.put('/franquicia/:id', adminController.actualizarFranquicia);
router.get('/franquicias/:id/detalle', adminController.obtenerDetalleFranquicia);

module.exports = router;
