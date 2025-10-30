const db = require('../config/database');

class IAPredictivaController {
    // Algoritmo de prediccion de gastos basado en promedios moviles y tendencias
    async predecirGastosMensuales(req, res) {
        try {
            const { categoria, meses_prediccion } = req.query;
            const mesesAPredecir = parseInt(meses_prediccion) || 3;

            // Obtener historial de gastos
            const gastosHistoricos = await db.all(`
                SELECT 
                    strftime('%Y-%m', fecha) as mes,
                    categoria,
                    SUM(monto) as total
                FROM gastos 
                WHERE usuario_id = ? ${categoria ? 'AND categoria = ?' : ''}
                GROUP BY strftime('%Y-%m', fecha), categoria
                ORDER BY mes DESC
                LIMIT 12
            `, categoria ? [req.userId, categoria] : [req.userId]);

            if (gastosHistoricos.length < 2) {
                return res.status(400).json({ 
                    error: 'No hay suficiente historial para realizar predicciones',
                    mensaje: 'Se necesitan al menos 2 meses de datos'
                });
            }

            // Calcular tendencia usando regresion lineal simple
            const predicciones = this.calcularPrediccionLineal(gastosHistoricos, mesesAPredecir);

            // Calcular confianza basada en consistencia de datos
            const confianza = this.calcularConfianza(gastosHistoricos);

            // Guardar prediccion
            await db.run(
                'INSERT INTO predicciones_ai (usuario_id, tipo_prediccion, datos_entrada, resultado, confianza) VALUES (?, ?, ?, ?, ?)',
                [req.userId, 'gastos_mensuales', JSON.stringify(gastosHistoricos), JSON.stringify(predicciones), confianza]
            );

            res.json({
                predicciones,
                confianza: `${confianza.toFixed(2)}%`,
                historial: gastosHistoricos,
                mensaje: 'Prediccion basada en tendencias historicas'
            });
        } catch (error) {
            console.error('Error en prediccion de gastos:', error);
            res.status(500).json({ error: 'Error al predecir gastos' });
        }
    }

    // Detectar anomalias en gastos usando desviacion estandar
    async detectarAnomalias(req, res) {
        try {
            const { mes, anio } = req.query;
            const mesActual = mes || new Date().getMonth() + 1;
            const anioActual = anio || new Date().getFullYear();

            // Obtener gastos del mes
            const gastosDelMes = await db.all(`
                SELECT * FROM gastos 
                WHERE usuario_id = ? 
                    AND strftime('%m', fecha) = ? 
                    AND strftime('%Y', fecha) = ?
            `, [req.userId, mesActual.toString().padStart(2, '0'), anioActual.toString()]);

            // Obtener promedio historico por categoria
            const promediosHistoricos = await db.all(`
                SELECT 
                    categoria,
                    AVG(monto) as promedio,
                    (AVG(monto * monto) - AVG(monto) * AVG(monto)) as varianza
                FROM gastos 
                WHERE usuario_id = ? 
                    AND (strftime('%Y-%m', fecha) < ?)
                GROUP BY categoria
            `, [req.userId, `${anioActual}-${mesActual.toString().padStart(2, '0')}`]);

            const anomalias = [];

            gastosDelMes.forEach(gasto => {
                const historico = promediosHistoricos.find(h => h.categoria === gasto.categoria);
                
                if (historico) {
                    const desviacionEstandar = Math.sqrt(historico.varianza);
                    const umbralSuperior = historico.promedio + (2 * desviacionEstandar);
                    const umbralInferior = historico.promedio - (2 * desviacionEstandar);

                    if (gasto.monto > umbralSuperior || gasto.monto < umbralInferior) {
                        anomalias.push({
                            gasto,
                            tipo: gasto.monto > umbralSuperior ? 'gasto_inusual_alto' : 'gasto_inusual_bajo',
                            promedio_historico: historico.promedio.toFixed(2),
                            desviacion: ((gasto.monto - historico.promedio) / historico.promedio * 100).toFixed(2) + '%'
                        });
                    }
                }
            });

            // Guardar analisis
            if (anomalias.length > 0) {
                await db.run(
                    'INSERT INTO predicciones_ai (usuario_id, tipo_prediccion, datos_entrada, resultado, confianza) VALUES (?, ?, ?, ?, ?)',
                    [req.userId, 'deteccion_anomalias', JSON.stringify({ mes: mesActual, anio: anioActual }), JSON.stringify(anomalias), 85]
                );
            }

            res.json({
                anomalias,
                total_anomalias: anomalias.length,
                mensaje: anomalias.length > 0 ? 'Se detectaron gastos inusuales' : 'No se detectaron anomalias'
            });
        } catch (error) {
            console.error('Error en deteccion de anomalias:', error);
            res.status(500).json({ error: 'Error al detectar anomalias' });
        }
    }

    // Sugerir metas de ahorro optimas
    async sugerirMetasAhorro(req, res) {
        try {
            // Obtener ingresos estimados (basado en diferencia entre gastos y ahorros actuales)
            const resumenFinanciero = await db.get(`
                SELECT 
                    SUM(g.monto) as total_gastos,
                    (SELECT SUM(monto_actual) FROM metas_ahorro WHERE usuario_id = ?) as total_ahorros
                FROM gastos g
                WHERE g.usuario_id = ? 
                    AND strftime('%Y-%m', g.fecha) >= date('now', '-3 months')
            `, [req.userId, req.userId]);

            const promedioGastosMensual = (resumenFinanciero.total_gastos || 0) / 3;
            const ahorroActual = resumenFinanciero.total_ahorros || 0;

            // Regla 50/30/20: 20% para ahorros
            const ingresoEstimado = promedioGastosMensual / 0.8; // Asumiendo que gastos son 80%
            const ahorroSugerido = ingresoEstimado * 0.2;

            const sugerencias = [
                {
                    tipo_plazo: 'corto',
                    nombre: 'Fondo de Emergencia',
                    monto_sugerido: promedioGastosMensual * 3,
                    descripcion: 'Equivalente a 3 meses de gastos para emergencias',
                    prioridad: 'alta'
                },
                {
                    tipo_plazo: 'mediano',
                    nombre: 'Ahorro para Objetivos',
                    monto_sugerido: ahorroSugerido * 12,
                    descripcion: 'Ahorro acumulado en 1 año siguiendo la regla 50/30/20',
                    prioridad: 'media'
                },
                {
                    tipo_plazo: 'largo',
                    nombre: 'Fondo de Retiro',
                    monto_sugerido: ingresoEstimado * 12 * 10,
                    descripcion: 'Proyeccion a 10 años para retiro o inversion',
                    prioridad: 'baja'
                }
            ];

            // Guardar sugerencias
            await db.run(
                'INSERT INTO predicciones_ai (usuario_id, tipo_prediccion, datos_entrada, resultado, confianza) VALUES (?, ?, ?, ?, ?)',
                [req.userId, 'sugerencias_ahorro', JSON.stringify(resumenFinanciero), JSON.stringify(sugerencias), 75]
            );

            res.json({
                sugerencias,
                analisis: {
                    promedio_gastos_mensual: promedioGastosMensual.toFixed(2),
                    ingreso_estimado: ingresoEstimado.toFixed(2),
                    ahorro_mensual_sugerido: ahorroSugerido.toFixed(2),
                    ahorro_actual: ahorroActual.toFixed(2)
                },
                mensaje: 'Sugerencias basadas en la regla 50/30/20 de finanzas personales'
            });
        } catch (error) {
            console.error('Error en sugerencias de ahorro:', error);
            res.status(500).json({ error: 'Error al generar sugerencias' });
        }
    }

    // Predecir saldos futuros de tarjetas de credito
    async predecirSaldosTarjetas(req, res) {
        try {
            const tarjetas = await db.all(
                'SELECT * FROM tarjetas_credito WHERE usuario_id = ?',
                [req.userId]
            );

            const predicciones = [];

            for (const tarjeta of tarjetas) {
                // Obtener historial de pagos
                const historialPagos = await db.all(
                    'SELECT * FROM pagos_tarjetas WHERE tarjeta_id = ? ORDER BY fecha DESC LIMIT 6',
                    [tarjeta.id]
                );

                const promedioPago = historialPagos.length > 0
                    ? historialPagos.reduce((sum, p) => sum + p.monto, 0) / historialPagos.length
                    : 0;

                // Proyectar saldo en 3 meses
                const interesMensual = (tarjeta.tasa_interes / 100) / 12;
                let saldoProyectado = tarjeta.saldo_actual;
                const proyeccion = [];

                for (let i = 1; i <= 3; i++) {
                    saldoProyectado = (saldoProyectado * (1 + interesMensual)) - promedioPago;
                    saldoProyectado = Math.max(0, saldoProyectado);
                    
                    proyeccion.push({
                        mes: i,
                        saldo_proyectado: saldoProyectado.toFixed(2),
                        credito_disponible: (tarjeta.limite - saldoProyectado).toFixed(2)
                    });
                }

                predicciones.push({
                    tarjeta: tarjeta.nombre,
                    saldo_actual: tarjeta.saldo_actual,
                    promedio_pago_mensual: promedioPago.toFixed(2),
                    proyeccion
                });
            }

            // Guardar prediccion
            await db.run(
                'INSERT INTO predicciones_ai (usuario_id, tipo_prediccion, datos_entrada, resultado, confianza) VALUES (?, ?, ?, ?, ?)',
                [req.userId, 'saldos_tarjetas', JSON.stringify(tarjetas), JSON.stringify(predicciones), 80]
            );

            res.json({
                predicciones,
                mensaje: 'Proyeccion basada en historial de pagos y tasa de interes'
            });
        } catch (error) {
            console.error('Error en prediccion de saldos:', error);
            res.status(500).json({ error: 'Error al predecir saldos' });
        }
    }

    // Analizar tendencias financieras
    async analizarTendencias(req, res) {
        try {
            const meses = parseInt(req.query.meses) || 6;

            const tendencias = await db.all(`
                SELECT 
                    strftime('%Y-%m', fecha) as mes,
                    SUM(monto) as total,
                    tipo
                FROM gastos 
                WHERE usuario_id = ? 
                    AND fecha >= date('now', '-${meses} months')
                GROUP BY strftime('%Y-%m', fecha), tipo
                ORDER BY mes ASC
            `, [req.userId]);

            // Calcular tendencia general
            const gastosPorMes = {};
            tendencias.forEach(t => {
                if (!gastosPorMes[t.mes]) {
                    gastosPorMes[t.mes] = 0;
                }
                gastosPorMes[t.mes] += t.total;
            });

            const mesesArray = Object.keys(gastosPorMes).sort();
            const totales = mesesArray.map(m => gastosPorMes[m]);

            // Calcular tendencia (crecimiento promedio)
            let tendenciaGeneral = 'estable';
            if (totales.length >= 2) {
                const primera = totales.slice(0, Math.floor(totales.length / 2));
                const segunda = totales.slice(Math.floor(totales.length / 2));
                
                const promedioPrimera = primera.reduce((a, b) => a + b, 0) / primera.length;
                const promedioSegunda = segunda.reduce((a, b) => a + b, 0) / segunda.length;

                const cambio = ((promedioSegunda - promedioPrimera) / promedioPrimera) * 100;

                if (cambio > 10) tendenciaGeneral = 'creciente';
                else if (cambio < -10) tendenciaGeneral = 'decreciente';
            }

            // Actualizar patrones de gastos
            const categorias = await db.all(`
                SELECT DISTINCT categoria FROM gastos WHERE usuario_id = ?
            `, [req.userId]);

            for (const cat of categorias) {
                const promedio = await db.get(`
                    SELECT AVG(total) as promedio
                    FROM (
                        SELECT SUM(monto) as total
                        FROM gastos
                        WHERE usuario_id = ? AND categoria = ?
                        GROUP BY strftime('%Y-%m', fecha)
                    )
                `, [req.userId, cat.categoria]);

                await db.run(`
                    INSERT OR REPLACE INTO patrones_gastos (usuario_id, categoria, promedio_mensual, tendencia, ultima_actualizacion)
                    VALUES (?, ?, ?, ?, CURRENT_TIMESTAMP)
                `, [req.userId, cat.categoria, promedio.promedio || 0, tendenciaGeneral]);
            }

            res.json({
                tendencia_general: tendenciaGeneral,
                analisis_mensual: mesesArray.map((mes, i) => ({
                    mes,
                    total: totales[i].toFixed(2)
                })),
                recomendacion: this.generarRecomendacion(tendenciaGeneral),
                mensaje: `Analisis de los ultimos ${meses} meses`
            });
        } catch (error) {
            console.error('Error en analisis de tendencias:', error);
            res.status(500).json({ error: 'Error al analizar tendencias' });
        }
    }

    // Obtener historial de predicciones
    async obtenerHistorialPredicciones(req, res) {
        try {
            const predicciones = await db.all(
                'SELECT * FROM predicciones_ai WHERE usuario_id = ? ORDER BY fecha_creacion DESC LIMIT 20',
                [req.userId]
            );

            const historial = predicciones.map(p => ({
                ...p,
                datos_entrada: JSON.parse(p.datos_entrada),
                resultado: JSON.parse(p.resultado)
            }));

            res.json({ historial });
        } catch (error) {
            console.error('Error al obtener historial:', error);
            res.status(500).json({ error: 'Error al obtener historial de predicciones' });
        }
    }

    // Metodos auxiliares
    calcularPrediccionLineal(datos, mesesAPredecir) {
        const n = datos.length;
        const x = Array.from({ length: n }, (_, i) => i);
        const y = datos.map(d => d.total);

        const sumX = x.reduce((a, b) => a + b, 0);
        const sumY = y.reduce((a, b) => a + b, 0);
        const sumXY = x.reduce((sum, xi, i) => sum + xi * y[i], 0);
        const sumXX = x.reduce((sum, xi) => sum + xi * xi, 0);

        const pendiente = (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX);
        const intercepto = (sumY - pendiente * sumX) / n;

        const predicciones = [];
        for (let i = 1; i <= mesesAPredecir; i++) {
            const valorPredicho = pendiente * (n + i - 1) + intercepto;
            predicciones.push({
                mes: i,
                monto_predicho: Math.max(0, valorPredicho).toFixed(2)
            });
        }

        return predicciones;
    }

    calcularConfianza(datos) {
        if (datos.length < 3) return 50;
        
        const valores = datos.map(d => d.total);
        const promedio = valores.reduce((a, b) => a + b, 0) / valores.length;
        const varianza = valores.reduce((sum, val) => sum + Math.pow(val - promedio, 2), 0) / valores.length;
        const desviacionEstandar = Math.sqrt(varianza);
        const coeficienteVariacion = (desviacionEstandar / promedio) * 100;

        // Menor variacion = mayor confianza
        if (coeficienteVariacion < 15) return 90;
        if (coeficienteVariacion < 30) return 75;
        if (coeficienteVariacion < 50) return 60;
        return 50;
    }

    generarRecomendacion(tendencia) {
        const recomendaciones = {
            'creciente': 'Tus gastos estan aumentando. Considera revisar tus gastos variables y crear un presupuesto mas estricto.',
            'decreciente': 'Tus gastos estan disminuyendo. Buen trabajo. Considera aumentar tus metas de ahorro.',
            'estable': 'Tus gastos se mantienen estables. Mantén el control y busca oportunidades para optimizar.'
        };

        return recomendaciones[tendencia] || 'Continua monitoreando tus finanzas regularmente.';
    }
}

module.exports = new IAPredictivaController();
