const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const { verifyToken, isSuperAdmin, isStaff } = require('../middlewares/authMiddleware');

// Siempre protegemos a nivel token primero
router.use(verifyToken);

// Auto-gestión universal
router.put('/me', userController.updateMe);

// Funcionalidad RRHH para Franquicias
router.get('/repartidores', isStaff, userController.getMisRepartidores);
router.post('/repartidor', isStaff, userController.createRepartidor);
router.put('/repartidor/:id', isStaff, userController.updateRepartidor);
router.delete('/repartidor/:id', isStaff, userController.deleteRepartidor);

// Funcionalidad Administrativa Macro (SuperAdmin)
router.get('/', isSuperAdmin, userController.getAllUsers);

router.get('/:id', userController.getUserById);
router.put('/:id', isSuperAdmin, userController.updateUser);
router.delete('/:id', isSuperAdmin, userController.deleteUser);

module.exports = router;
