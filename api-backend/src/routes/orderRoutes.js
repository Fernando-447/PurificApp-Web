const express = require('express');
const router = express.Router();
const orderController = require('../controllers/orderController');
const { verifyToken, isStaff } = require('../middlewares/authMiddleware');

router.use(verifyToken);
router.post('/', orderController.createOrder); 
router.get('/mis-pedidos', orderController.getMyOrders); 
router.get('/', isStaff, orderController.getAllOrders); 
router.get('/:id/detalles', isStaff, orderController.getOrderDetails); 
router.put('/:id/asignar-repartidor', isStaff, orderController.assignDriver); 
router.put('/:id/estado', isStaff, orderController.updateStatus); 
router.put('/:id/items', isStaff, orderController.updateOrderItems); 

module.exports = router;
