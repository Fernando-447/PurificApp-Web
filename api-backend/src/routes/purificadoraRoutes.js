const express = require('express');
const router = express.Router();
const purificadoraController = require('../controllers/purificadoraController');
const { verifyToken } = require('../middlewares/authMiddleware');

router.get('/', verifyToken, purificadoraController.getAll);

module.exports = router;
