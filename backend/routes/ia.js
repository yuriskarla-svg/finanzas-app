const express = require('express');
const router = express.Router();
const iaController = require('../controllers/iaController');
const authMiddleware = require('../middleware/auth');

router.use(authMiddleware);

router.get('/predecir-gastos', iaController.predecirGastosMensuales);
router.get('/detectar-anomalias', iaController.detectarAnomalias);
router.get('/sugerir-ahorro', iaController.sugerirMetasAhorro);
router.get('/predecir-tarjetas', iaController.predecirSaldosTarjetas);
router.get('/analizar-tendencias', iaController.analizarTendencias);
router.get('/historial', iaController.obtenerHistorialPredicciones);

module.exports = router;
