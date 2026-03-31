const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController');
const { verifyToken, isStaff } = require('../middlewares/authMiddleware');

router.use(verifyToken);
router.get('/', productController.getAllProducts);
router.get('/:id', productController.getProductById);

// Usamos isStaff (Requiere ser empleado o dueño) en vez de isAdmin
router.post('/', isStaff, productController.createProduct);
router.put('/:id', isStaff, productController.updateProduct);
router.delete('/:id', isStaff, productController.deleteProduct);

module.exports = router;
