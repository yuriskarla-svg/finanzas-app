const db = require('../config/database');

class CreditoController {
    // ==================== SCORE CREDITICIO ====================
    
    async registrarScore(req, res) {
        try {
            const { score, fecha, nota } = req.body;

            if (!score || !fecha) {
                return res.status(400).json({ error: 'Score y fecha son requeridos' });
            }

            if (score < 300 || score > 850) {
                return res.status(400).json({ error: 'Score debe estar entre 300 y 850' });
            }

            const result = await db.run(
                'INSERT INTO score_crediticio (usuario_id, score, fecha, nota) VALUES (?, ?, ?, ?)',
                [req.userId, score, fecha, nota || '']
            );

            // Actualizar factores automáticamente
            await this.actualizarFactoresCredito(req.userId);

            // Crear alerta si el score cambió significativamente
            const scoreAnterior = await this.obtenerScoreAnterior(req.userId, fecha);
            if (scoreAnterior && Math.abs(score - scoreAnterior.score) >= 20) {
                await this.crearAlerta(
                    req.userId,
                    'cambio_score',
                    `Tu score cambió de ${scoreAnterior.score} a ${score} (${score > scoreAnterior.score ? '+' : ''}${score - scoreAnterior.score} puntos)`,
                    'alta'
                );
            }

            res.status(201).json({
                message: 'Score registrado exitosamente',
                score: { id: result.id, score, fecha, nota }
            });
        } catch (error) {
            console.error('Error al registrar score:', error);
            res.status(500).json({ error: 'Error al registrar score' });
        }
    }

    async obtenerHistorialScore(req, res) {
        try {
            const { limite } = req.query;
            const limit = parseInt(limite) || 50;

            const historial = await db.all(
                'SELECT * FROM score_crediticio WHERE usuario_id = ? ORDER BY fecha DESC LIMIT ?',
                [req.userId, limit]
            );

            res.json({ historial });
        } catch (error) {
            console.error('Error al obtener historial:', error);
            res.status(500).json({ error: 'Error al obtener historial' });
        }
    }

    async obtenerScoreActual(req, res) {
        try {
            const scoreActual = await db.get(
                'SELECT * FROM score_crediticio WHERE usuario_id = ? ORDER BY fecha DESC LIMIT 1',
                [req.userId]
            );

            if (!scoreActual) {
                return res.status(404).json({ error: 'No hay score registrado' });
            }

            res.json({ score: scoreActual });
        } catch (error) {
            console.error('Error al obtener score:', error);
            res.status(500).json({ error: 'Error al obtener score' });
        }
    }

    // ==================== FACTORES DE CRÉDITO ====================
    
    async obtenerFactores(req, res) {
        try {
            const factores = await db.all(
                'SELECT * FROM factores_credito WHERE usuario_id = ? ORDER BY peso DESC',
                [req.userId]
            );

            res.json({ factores });
        } catch (error) {
            console.error('Error al obtener factores:', error);
            res.status(500).json({ error: 'Error al obtener factores' });
        }
    }

    async actualizarFactoresCredito(usuarioId) {
        try {
            // Factor 1: Historial de pagos (35%)
            const pagosATiempo = await this.calcularPagosATiempo(usuarioId);
            await this.guardarFactor(usuarioId, 'historial_pagos', pagosATiempo, 35);

            // Factor 2: Utilización de crédito (30%)
            const utilizacion = await this.calcularUtilizacionCredito(usuarioId);
            await this.guardarFactor(usuarioId, 'utilizacion_credito', utilizacion, 30);

            // Factor 3: Tiempo de historial (15%)
            const tiempoHistorial = await this.calcularTiempoHistorial(usuarioId);
            await this.guardarFactor(usuarioId, 'tiempo_historial', tiempoHistorial, 15);

            // Factor 4: Diversificación (10%)
            const diversificacion = await this.calcularDiversificacion(usuarioId);
            await this.guardarFactor(usuarioId, 'diversificacion', diversificacion, 10);

            // Factor 5: Consultas recientes (10%)
            const consultas = await this.calcularImpactoConsultas(usuarioId);
            await this.guardarFactor(usuarioId, 'consultas_recientes', consultas, 10);

        } catch (error) {
            console.error('Error al actualizar factores:', error);
        }
    }

    async guardarFactor(usuarioId, factor, valor, peso) {
        await db.run(`
            INSERT OR REPLACE INTO factores_credito (id, usuario_id, factor, valor, peso, ultima_actualizacion)
            VALUES (
                (SELECT id FROM factores_credito WHERE usuario_id = ? AND factor = ?),
                ?, ?, ?, ?, CURRENT_TIMESTAMP
            )
        `, [usuarioId, factor, usuarioId, factor, valor, peso]);
    }

    // ==================== PAGOS PROGRAMADOS ====================
    
    async programarPago(req, res) {
        try {
            const { tarjeta_id, fecha_pago, monto, nota } = req.body;

            if (!tarjeta_id || !fecha_pago || !monto) {
                return res.status(400).json({ error: 'Tarjeta, fecha y monto son requeridos' });
            }

            const result = await db.run(
                'INSERT INTO pagos_programados (tarjeta_id, fecha_pago, monto, nota) VALUES (?, ?, ?, ?)',
                [tarjeta_id, fecha_pago, monto, nota || '']
            );

            // Crear alerta para recordatorio de pago
            const diasHasta = this.diasHastaFecha(fecha_pago);
            if (diasHasta <= 3 && diasHasta >= 0) {
                const tarjeta = await db.get('SELECT nombre FROM tarjetas_credito WHERE id = ?', [tarjeta_id]);
                await this.crearAlerta(
                    req.userId,
                    'pago_proximo',
                    `Pago de ${tarjeta.nombre} programado en ${diasHasta} días ($${monto})`,
                    'alta'
                );
            }

            res.status(201).json({
                message: 'Pago programado exitosamente',
                pago: { id: result.id, tarjeta_id, fecha_pago, monto }
            });
        } catch (error) {
            console.error('Error al programar pago:', error);
            res.status(500).json({ error: 'Error al programar pago' });
        }
    }

    async obtenerPagosProgramados(req, res) {
        try {
            const pagos = await db.all(`
                SELECT pp.*, tc.nombre as tarjeta_nombre
                FROM pagos_programados pp
                JOIN tarjetas_credito tc ON pp.tarjeta_id = tc.id
                WHERE tc.usuario_id = ?
                ORDER BY pp.fecha_pago ASC
            `, [req.userId]);

            res.json({ pagos });
        } catch (error) {
            console.error('Error al obtener pagos:', error);
            res.status(500).json({ error: 'Error al obtener pagos' });
        }
    }

    async marcarPagoProgramado(req, res) {
        try {
            const { id, fecha_pago_real } = req.body;

            await db.run(
                'UPDATE pagos_programados SET pagado = 1, fecha_pago_real = ? WHERE id = ?',
                [fecha_pago_real || new Date().toISOString().split('T')[0], id]
            );

            res.json({ message: 'Pago marcado como realizado' });
        } catch (error) {
            console.error('Error al marcar pago:', error);
            res.status(500).json({ error: 'Error al marcar pago' });
        }
    }

    // ==================== METAS DE CRÉDITO ====================
    
    async crearMetaCredito(req, res) {
        try {
            const { score_objetivo, fecha_objetivo } = req.body;

            if (!score_objetivo) {
                return res.status(400).json({ error: 'Score objetivo es requerido' });
            }

            if (score_objetivo < 300 || score_objetivo > 850) {
                return res.status(400).json({ error: 'Score objetivo debe estar entre 300 y 850' });
            }

            // Obtener score actual
            const scoreActual = await db.get(
                'SELECT score FROM score_crediticio WHERE usuario_id = ? ORDER BY fecha DESC LIMIT 1',
                [req.userId]
            );

            const result = await db.run(
                'INSERT INTO metas_credito (usuario_id, score_objetivo, fecha_objetivo, score_actual, progreso) VALUES (?, ?, ?, ?, ?)',
                [req.userId, score_objetivo, fecha_objetivo, scoreActual?.score || 0, 0]
            );

            res.status(201).json({
                message: 'Meta de crédito creada exitosamente',
                meta: { id: result.id, score_objetivo, fecha_objetivo }
            });
        } catch (error) {
            console.error('Error al crear meta:', error);
            res.status(500).json({ error: 'Error al crear meta' });
        }
    }

    async obtenerMetasCredito(req, res) {
        try {
            const metas = await db.all(
                'SELECT * FROM metas_credito WHERE usuario_id = ? ORDER BY created_at DESC',
                [req.userId]
            );

            res.json({ metas });
        } catch (error) {
            console.error('Error al obtener metas:', error);
            res.status(500).json({ error: 'Error al obtener metas' });
        }
    }

    // ==================== RECOMENDACIONES IA ====================
    
    async obtenerRecomendaciones(req, res) {
        try {
            const recomendaciones = [];

            // Obtener datos del usuario
            const tarjetas = await db.all(
                'SELECT * FROM tarjetas_credito WHERE usuario_id = ?',
                [req.userId]
            );

            const scoreActual = await db.get(
                'SELECT score FROM score_crediticio WHERE usuario_id = ? ORDER BY fecha DESC LIMIT 1',
                [req.userId]
            );

            // Recomendación 1: Utilización de crédito
            for (const tarjeta of tarjetas) {
                const utilizacion = (tarjeta.saldo_actual / tarjeta.limite) * 100;
                
                if (utilizacion > 80) {
                    recomendaciones.push({
                        tipo: 'utilizacion_alta',
                        prioridad: 'alta',
                        tarjeta: tarjeta.nombre,
                        mensaje: `Tu tarjeta ${tarjeta.nombre} tiene ${utilizacion.toFixed(1)}% de utilización. Reduce a menos del 30% para mejorar tu score.`,
                        accion: `Paga $${(tarjeta.saldo_actual - (tarjeta.limite * 0.3)).toFixed(2)} adicionales`,
                        impacto_estimado: '+15 a +30 puntos'
                    });
                } else if (utilizacion > 30 && utilizacion <= 80) {
                    recomendaciones.push({
                        tipo: 'utilizacion_media',
                        prioridad: 'media',
                        tarjeta: tarjeta.nombre,
                        mensaje: `${tarjeta.nombre} está al ${utilizacion.toFixed(1)}%. Ideal mantenerla bajo 30%.`,
                        accion: `Paga $${(tarjeta.saldo_actual - (tarjeta.limite * 0.3)).toFixed(2)}`,
                        impacto_estimado: '+5 a +15 puntos'
                    });
                }
            }

            // Recomendación 2: Pagos pendientes
            const pagosPendientes = await db.all(`
                SELECT pp.*, tc.nombre as tarjeta_nombre
                FROM pagos_programados pp
                JOIN tarjetas_credito tc ON pp.tarjeta_id = tc.id
                WHERE tc.usuario_id = ? AND pp.pagado = 0 AND pp.fecha_pago <= date('now', '+7 days')
                ORDER BY pp.fecha_pago ASC
            `, [req.userId]);

            if (pagosPendientes.length > 0) {
                recomendaciones.push({
                    tipo: 'pagos_proximos',
                    prioridad: 'alta',
                    mensaje: `Tienes ${pagosPendientes.length} pago(s) programado(s) en los próximos 7 días`,
                    accion: 'Revisar calendario de pagos',
                    impacto_estimado: 'Mantener historial positivo'
                });
            }

            // Recomendación 3: Estrategia de mejora
            if (scoreActual && scoreActual.score < 700) {
                recomendaciones.push({
                    tipo: 'estrategia_mejora',
                    prioridad: 'media',
                    mensaje: 'Con tu score actual, puedes mejorarlo siguiendo estos pasos',
                    accion: '1) Mantén utilización bajo 30%, 2) Paga siempre a tiempo, 3) No cierres tarjetas antiguas',
                    impacto_estimado: '+50 a +100 puntos en 6 meses'
                });
            }

            // Recomendación 4: Diversificación
            if (tarjetas.length < 2) {
                recomendaciones.push({
                    tipo: 'diversificacion',
                    prioridad: 'baja',
                    mensaje: 'Considera agregar otro tipo de crédito para diversificar tu historial',
                    accion: 'Una segunda tarjeta o crédito automotriz mejora tu mix crediticio',
                    impacto_estimado: '+10 a +20 puntos'
                });
            }

            res.json({ recomendaciones, total: recomendaciones.length });
        } catch (error) {
            console.error('Error al obtener recomendaciones:', error);
            res.status(500).json({ error: 'Error al obtener recomendaciones' });
        }
    }

    // ==================== CALCULADORA DE IMPACTO ====================
    
    async calcularImpactoPago(req, res) {
        try {
            const { tarjeta_id, monto_pago } = req.body;

            const tarjeta = await db.get(
                'SELECT * FROM tarjetas_credito WHERE id = ? AND usuario_id = ?',
                [tarjeta_id, req.userId]
            );

            if (!tarjeta) {
                return res.status(404).json({ error: 'Tarjeta no encontrada' });
            }

            const saldoActual = tarjeta.saldo_actual;
            const saldoNuevo = saldoActual - monto_pago;
            const utilizacionActual = (saldoActual / tarjeta.limite) * 100;
            const utilizacionNueva = (saldoNuevo / tarjeta.limite) * 100;

            let impactoScore = 0;
            let mensaje = '';

            // Calcular impacto según reducción de utilización
            if (utilizacionActual > 80 && utilizacionNueva <= 30) {
                impactoScore = 30;
                mensaje = 'Excelente impacto: De alta a óptima utilización';
            } else if (utilizacionActual > 50 && utilizacionNueva <= 30) {
                impactoScore = 20;
                mensaje = 'Muy buen impacto: Llegas a utilización óptima';
            } else if (utilizacionActual > 30 && utilizacionNueva <= 30) {
                impactoScore = 15;
                mensaje = 'Buen impacto: Alcanzas el umbral ideal';
            } else if (utilizacionNueva < utilizacionActual) {
                impactoScore = Math.floor((utilizacionActual - utilizacionNueva) / 5);
                mensaje = 'Impacto positivo: Reduces tu utilización';
            }

            res.json({
                simulacion: {
                    saldo_actual: saldoActual,
                    saldo_nuevo: saldoNuevo,
                    utilizacion_actual: utilizacionActual.toFixed(1) + '%',
                    utilizacion_nueva: utilizacionNueva.toFixed(1) + '%',
                    impacto_score: `+${impactoScore} puntos`,
                    mensaje,
                    recomendacion: utilizacionNueva > 30 ? 
                        `Paga $${(saldoNuevo - (tarjeta.limite * 0.3)).toFixed(2)} más para llegar al 30%` : 
                        'Utilización óptima alcanzada'
                }
            });
        } catch (error) {
            console.error('Error al calcular impacto:', error);
            res.status(500).json({ error: 'Error al calcular impacto' });
        }
    }

    // ==================== ALERTAS ====================
    
    async obtenerAlertas(req, res) {
        try {
            const alertas = await db.all(
                'SELECT * FROM alertas_credito WHERE usuario_id = ? ORDER BY fecha_alerta DESC LIMIT 20',
                [req.userId]
            );

            res.json({ alertas });
        } catch (error) {
            console.error('Error al obtener alertas:', error);
            res.status(500).json({ error: 'Error al obtener alertas' });
        }
    }

    async marcarAlertaLeida(req, res) {
        try {
            const { id } = req.params;

            await db.run(
                'UPDATE alertas_credito SET leida = 1 WHERE id = ? AND usuario_id = ?',
                [id, req.userId]
            );

            res.json({ message: 'Alerta marcada como leída' });
        } catch (error) {
            console.error('Error al marcar alerta:', error);
            res.status(500).json({ error: 'Error al marcar alerta' });
        }
    }

    async crearAlerta(usuarioId, tipo, mensaje, prioridad = 'media') {
        try {
            await db.run(
                'INSERT INTO alertas_credito (usuario_id, tipo_alerta, mensaje, prioridad) VALUES (?, ?, ?, ?)',
                [usuarioId, tipo, mensaje, prioridad]
            );
        } catch (error) {
            console.error('Error al crear alerta:', error);
        }
    }

    // ==================== CONSULTAS ====================
    
    async registrarConsulta(req, res) {
        try {
            const { fecha_consulta, tipo_consulta, entidad, impacto } = req.body;

            const result = await db.run(
                'INSERT INTO historial_consultas (usuario_id, fecha_consulta, tipo_consulta, entidad, impacto) VALUES (?, ?, ?, ?, ?)',
                [req.userId, fecha_consulta, tipo_consulta, entidad || '', impacto || 'suave']
            );

            res.status(201).json({
                message: 'Consulta registrada exitosamente',
                consulta: { id: result.id }
            });
        } catch (error) {
            console.error('Error al registrar consulta:', error);
            res.status(500).json({ error: 'Error al registrar consulta' });
        }
    }

    async obtenerConsultas(req, res) {
        try {
            const consultas = await db.all(
                'SELECT * FROM historial_consultas WHERE usuario_id = ? ORDER BY fecha_consulta DESC',
                [req.userId]
            );

            res.json({ consultas });
        } catch (error) {
            console.error('Error al obtener consultas:', error);
            res.status(500).json({ error: 'Error al obtener consultas' });
        }
    }

    // ==================== MÉTODOS AUXILIARES ====================
    
    async obtenerScoreAnterior(usuarioId, fechaActual) {
        return await db.get(
            'SELECT * FROM score_crediticio WHERE usuario_id = ? AND fecha < ? ORDER BY fecha DESC LIMIT 1',
            [usuarioId, fechaActual]
        );
    }

    async calcularPagosATiempo(usuarioId) {
        const pagos = await db.all(`
            SELECT COUNT(*) as total,
                   SUM(CASE WHEN fecha_pago_real <= fecha_pago THEN 1 ELSE 0 END) as a_tiempo
            FROM pagos_programados pp
            JOIN tarjetas_credito tc ON pp.tarjeta_id = tc.id
            WHERE tc.usuario_id = ? AND pp.pagado = 1
        `, [usuarioId]);

        if (pagos[0].total === 0) return 100;
        return (pagos[0].a_tiempo / pagos[0].total) * 100;
    }

    async calcularUtilizacionCredito(usuarioId) {
        const tarjetas = await db.all(
            'SELECT saldo_actual, limite FROM tarjetas_credito WHERE usuario_id = ?',
            [usuarioId]
        );

        if (tarjetas.length === 0) return 0;

        const totalSaldo = tarjetas.reduce((sum, t) => sum + t.saldo_actual, 0);
        const totalLimite = tarjetas.reduce((sum, t) => sum + t.limite, 0);

        return totalLimite > 0 ? (totalSaldo / totalLimite) * 100 : 0;
    }

    async calcularTiempoHistorial(usuarioId) {
        const tarjetaMasAntigua = await db.get(
            'SELECT MIN(created_at) as fecha FROM tarjetas_credito WHERE usuario_id = ?',
            [usuarioId]
        );

        if (!tarjetaMasAntigua || !tarjetaMasAntigua.fecha) return 0;

        const meses = this.mesesEntre(new Date(tarjetaMasAntigua.fecha), new Date());
        return Math.min(meses / 120 * 100, 100); // 10 años = 100%
    }

    async calcularDiversificacion(usuarioId) {
        const tarjetas = await db.get(
            'SELECT COUNT(*) as total FROM tarjetas_credito WHERE usuario_id = ?',
            [usuarioId]
        );

        // Puntuación basada en número de cuentas
        if (tarjetas.total >= 5) return 100;
        if (tarjetas.total >= 3) return 75;
        if (tarjetas.total >= 2) return 50;
        if (tarjetas.total === 1) return 25;
        return 0;
    }

    async calcularImpactoConsultas(usuarioId) {
        const consultas = await db.get(`
            SELECT COUNT(*) as total
            FROM historial_consultas
            WHERE usuario_id = ? AND fecha_consulta >= date('now', '-2 years')
        `, [usuarioId]);

        // Menos consultas = mejor score
        if (consultas.total === 0) return 100;
        if (consultas.total <= 2) return 90;
        if (consultas.total <= 5) return 70;
        if (consultas.total <= 10) return 50;
        return 30;
    }

    diasHastaFecha(fecha) {
        const hoy = new Date();
        const futuro = new Date(fecha);
        const diff = futuro - hoy;
        return Math.ceil(diff / (1000 * 60 * 60 * 24));
    }

    mesesEntre(fecha1, fecha2) {
        return (fecha2.getFullYear() - fecha1.getFullYear()) * 12 + 
               (fecha2.getMonth() - fecha1.getMonth());
    }
}

module.exports = new CreditoController();
