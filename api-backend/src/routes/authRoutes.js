const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');

// Estas rutas se anidarán bajo /api/auth
router.post('/register', authController.register);
router.post('/login', authController.login);
router.post('/recuperar', authController.recuperarPassword);
router.post('/completar-recuperacion', authController.completarRecuperacion);

module.exports = router;
