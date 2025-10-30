const express = require('express');
const router = express.Router();
const tarjetasController = require('../controllers/tarjetasController');
const authMiddleware = require('../middleware/auth');

router.use(authMiddleware);

router.post('/', tarjetasController.crear);
router.get('/', tarjetasController.listar);
router.get('/:id', tarjetasController.obtenerPorId);
router.put('/:id', tarjetasController.actualizar);
router.delete('/:id', tarjetasController.eliminar);
router.post('/pago', tarjetasController.registrarPago);
router.post('/cargo', tarjetasController.registrarCargo);

module.exports = router;
