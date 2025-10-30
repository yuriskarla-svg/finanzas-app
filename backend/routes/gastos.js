const express = require('express');
const router = express.Router();
const gastosController = require('../controllers/gastosController');
const authMiddleware = require('../middleware/auth');

router.use(authMiddleware);

router.post('/', gastosController.crear);
router.get('/', gastosController.listar);
router.get('/resumen', gastosController.obtenerResumenMensual);
router.get('/:id', gastosController.obtenerPorId);
router.put('/:id', gastosController.actualizar);
router.delete('/:id', gastosController.eliminar);

module.exports = router;
