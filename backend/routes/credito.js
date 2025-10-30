const express = require('express');
const router = express.Router();
const creditoController = require('../controllers/creditoController');
const authMiddleware = require('../middleware/auth');

router.use(authMiddleware);

// Score Crediticio
router.post('/score', creditoController.registrarScore);
router.get('/score', creditoController.obtenerScoreActual);
router.get('/score/historial', creditoController.obtenerHistorialScore);

// Factores de Crédito
router.get('/factores', creditoController.obtenerFactores);

// Pagos Programados
router.post('/pagos', creditoController.programarPago);
router.get('/pagos', creditoController.obtenerPagosProgramados);
router.put('/pagos/marcar', creditoController.marcarPagoProgramado);

// Metas de Crédito
router.post('/metas', creditoController.crearMetaCredito);
router.get('/metas', creditoController.obtenerMetasCredito);

// Recomendaciones IA
router.get('/recomendaciones', creditoController.obtenerRecomendaciones);

// Calculadora de Impacto
router.post('/calcular-impacto', creditoController.calcularImpactoPago);

// Alertas
router.get('/alertas', creditoController.obtenerAlertas);
router.put('/alertas/:id/leer', creditoController.marcarAlertaLeida);

// Consultas
router.post('/consultas', creditoController.registrarConsulta);
router.get('/consultas', creditoController.obtenerConsultas);

module.exports = router;
