const express = require('express');
const router = express.Router();
const direccionController = require('../controllers/direccionController');
const { verifyToken } = require('../middlewares/authMiddleware');

router.use(verifyToken);
router.get('/', direccionController.getMisDirecciones);
router.post('/', direccionController.addDireccion);
router.delete('/:id', direccionController.deleteDireccion);
router.put('/:id', direccionController.updateDireccion);
router.put('/:id/principal', direccionController.setPrincipal);

module.exports = router;
