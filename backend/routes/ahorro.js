const express = require('express');
const router = express.Router();
const ahorroController = require('../controllers/ahorroController');
const authMiddleware = require('../middleware/auth');

router.use(authMiddleware);

// Metas de ahorro
router.post('/metas', ahorroController.crearMeta);
router.get('/metas', ahorroController.listarMetas);
router.put('/metas/:id', ahorroController.actualizarMeta);
router.delete('/metas/:id', ahorroController.eliminarMeta);

// Planes de ahorro
router.post('/planes', ahorroController.crearPlan);
router.get('/planes', ahorroController.listarPlanes);
router.put('/planes/:id', ahorroController.actualizarPlan);
router.delete('/planes/:id', ahorroController.eliminarPlan);

module.exports = router;
