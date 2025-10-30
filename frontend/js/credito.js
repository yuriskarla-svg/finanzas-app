// Gestion de Credito
class Credito {
    constructor() {
        this.scoreChart = null;
        this.factoresChart = null;
        this.init();
    }

    init() {
        // Botones principales
        document.getElementById('btn-registrar-score')?.addEventListener('click', () => this.mostrarFormularioScore());
        document.getElementById('btn-programar-pago-credito')?.addEventListener('click', () => this.mostrarFormularioPago());
        document.getElementById('btn-nueva-meta-credito')?.addEventListener('click', () => this.mostrarFormularioMeta());
        document.getElementById('btn-calcular-impacto')?.addEventListener('click', () => this.mostrarCalculadora());
        document.getElementById('btn-registrar-consulta')?.addEventListener('click', () => this.mostrarFormularioConsulta());
        
        // Recargar recomendaciones
        document.getElementById('btn-refrescar-recomendaciones')?.addEventListener('click', () => this.cargarRecomendaciones());
    }

    async cargarDashboard() {
        try {
            // Cargar score actual
            await this.cargarScoreActual();
            
            // Cargar factores
            await this.cargarFactores();
            
            // Cargar recomendaciones
            await this.cargarRecomendaciones();
            
            // Cargar alertas
            await this.cargarAlertas();
            
            // Cargar pagos programados
            await this.cargarPagosProgramados();
            
            // Cargar metas
            await this.cargarMetas();
        } catch (error) {
            console.error('Error al cargar dashboard de credito:', error);
        }
    }

    async cargarScoreActual() {
        try {
            const response = await api.obtenerScoreActual();
            const scoreElement = document.getElementById('score-actual');
            
            if (scoreElement) {
                scoreElement.textContent = response.score.score;
                
                // Color segun rango
                const score = response.score.score;
                if (score >= 750) scoreElement.style.color = '#10b981';
                else if (score >= 650) scoreElement.style.color = '#f59e0b';
                else scoreElement.style.color = '#ef4444';
            }

            // Cargar historial para grafico
            await this.cargarGraficoScore();
        } catch (error) {
            const scoreElement = document.getElementById('score-actual');
            if (scoreElement) scoreElement.textContent = 'Sin datos';
        }
    }

    async cargarGraficoScore() {
        try {
            const response = await api.obtenerHistorialScore(12);
            const ctx = document.getElementById('chart-score-historial');
            
            if (!ctx) return;

            const datos = response.historial.reverse();
            const fechas = datos.map(d => d.fecha);
            const scores = datos.map(d => d.score);

            if (this.scoreChart) {
                this.scoreChart.destroy();
            }

            this.scoreChart = new Chart(ctx, {
                type: 'line',
                data: {
                    labels: fechas,
                    datasets: [{
                        label: 'Score Crediticio',
                        data: scores,
                        borderColor: '#2563eb',
                        backgroundColor: 'rgba(37, 99, 235, 0.1)',
                        tension: 0.4,
                        fill: true
                    }]
                },
                options: {
                    responsive: true,
                    plugins: {
                        legend: {
                            display: false
                        }
                    },
                    scales: {
                        y: {
                            beginAtZero: false,
                            min: 300,
                            max: 850
                        }
                    }
                }
            });
        } catch (error) {
            console.error('Error al cargar grafico de score:', error);
        }
    }

    async cargarFactores() {
        try {
            const response = await api.obtenerFactoresCredito();
            const container = document.getElementById('factores-list');
            
            if (!container) return;

            if (response.factores.length === 0) {
                container.innerHTML = '<p>No hay factores registrados</p>';
                return;
            }

            container.innerHTML = response.factores.map(factor => {
                const valor = parseFloat(factor.valor).toFixed(1);
                const color = valor >= 80 ? '#10b981' : valor >= 50 ? '#f59e0b' : '#ef4444';

                return `
                    <div class="factor-item">
                        <div class="factor-info">
                            <h4>${this.formatFactorName(factor.factor)}</h4>
                            <div class="progress-bar">
                                <div class="progress-fill" style="width: ${valor}%; background: ${color}"></div>
                            </div>
                            <p style="font-size: 12px; margin-top: 4px;">${valor}% - Peso: ${factor.peso}%</p>
                        </div>
                    </div>
                `;
            }).join('');

            // Crear grafico de radar para factores
            this.crearGraficoFactores(response.factores);
        } catch (error) {
            console.error('Error al cargar factores:', error);
        }
    }

    crearGraficoFactores(factores) {
        const ctx = document.getElementById('chart-factores');
        if (!ctx) return;

        if (this.factoresChart) {
            this.factoresChart.destroy();
        }

        this.factoresChart = new Chart(ctx, {
            type: 'radar',
            data: {
                labels: factores.map(f => this.formatFactorName(f.factor)),
                datasets: [{
                    label: 'Factores de Credito',
                    data: factores.map(f => f.valor),
                    borderColor: '#2563eb',
                    backgroundColor: 'rgba(37, 99, 235, 0.2)'
                }]
            },
            options: {
                responsive: true,
                scales: {
                    r: {
                        beginAtZero: true,
                        max: 100
                    }
                }
            }
        });
    }

    async cargarRecomendaciones() {
        try {
            const response = await api.obtenerRecomendacionesCredito();
            const container = document.getElementById('recomendaciones-list');
            
            if (!container) return;

            if (response.recomendaciones.length === 0) {
                container.innerHTML = '<div class="alert alert-success">No hay recomendaciones. Todo esta en orden.</div>';
                return;
            }

            container.innerHTML = response.recomendaciones.map(rec => {
                const alertClass = rec.prioridad === 'alta' ? 'alert-danger' : 
                                   rec.prioridad === 'media' ? 'alert-warning' : 'alert-info';

                return `
                    <div class="alert ${alertClass}">
                        <h4>${rec.mensaje}</h4>
                        <p><strong>Accion:</strong> ${rec.accion}</p>
                        <p><strong>Impacto estimado:</strong> ${rec.impacto_estimado}</p>
                    </div>
                `;
            }).join('');
        } catch (error) {
            console.error('Error al cargar recomendaciones:', error);
        }
    }

    async cargarAlertas() {
        try {
            const response = await api.obtenerAlertasCredito();
            const container = document.getElementById('alertas-credito-list');
            
            if (!container) return;

            const alertasNoLeidas = response.alertas.filter(a => !a.leida);

            if (alertasNoLeidas.length === 0) {
                container.innerHTML = '<p>No hay alertas pendientes</p>';
                return;
            }

            container.innerHTML = alertasNoLeidas.map(alerta => {
                const alertClass = alerta.prioridad === 'alta' ? 'alert-danger' : 
                                   alerta.prioridad === 'media' ? 'alert-warning' : 'alert-info';

                return `
                    <div class="alert ${alertClass}">
                        ${alerta.mensaje}
                        <button class="btn btn-secondary btn-sm" onclick="credito.marcarAlertaLeida(${alerta.id})" style="margin-left: 8px;">Marcar leida</button>
                    </div>
                `;
            }).join('');
        } catch (error) {
            console.error('Error al cargar alertas:', error);
        }
    }

    async marcarAlertaLeida(id) {
        try {
            await api.marcarAlertaLeida(id);
            await this.cargarAlertas();
        } catch (error) {
            alert('Error al marcar alerta: ' + error.message);
        }
    }

    async cargarPagosProgramados() {
        try {
            const response = await api.obtenerPagosProgramados();
            const container = document.getElementById('pagos-programados-list');
            
            if (!container) return;

            const pagosPendientes = response.pagos.filter(p => !p.pagado);

            if (pagosPendientes.length === 0) {
                container.innerHTML = '<p>No hay pagos programados</p>';
                return;
            }

            container.innerHTML = pagosPendientes.map(pago => {
                const diasRestantes = this.diasHastaFecha(pago.fecha_pago);
                const urgente = diasRestantes <= 3;

                return `
                    <div class="data-item" style="border-left: 3px solid ${urgente ? '#ef4444' : '#2563eb'}">
                        <div class="data-item-info">
                            <h4>${pago.tarjeta_nombre}</h4>
                            <p>Monto: $${parseFloat(pago.monto).toFixed(2)}</p>
                            <p>Fecha: ${pago.fecha_pago} ${urgente ? '(URGENTE)' : `(${diasRestantes} dias)`}</p>
                        </div>
                        <div class="data-item-actions">
                            <button class="btn btn-success" onclick="credito.marcarPagado(${pago.id})">Marcar Pagado</button>
                        </div>
                    </div>
                `;
            }).join('');
        } catch (error) {
            console.error('Error al cargar pagos programados:', error);
        }
    }

    async marcarPagado(id) {
        const fechaReal = new Date().toISOString().split('T')[0];
        try {
            await api.marcarPagoProgramado(id, fechaReal);
            await this.cargarPagosProgramados();
            await this.cargarAlertas();
        } catch (error) {
            alert('Error al marcar pago: ' + error.message);
        }
    }

    async cargarMetas() {
        try {
            const response = await api.obtenerMetasCredito();
            const container = document.getElementById('metas-credito-list');
            
            if (!container) return;

            const metasActivas = response.metas.filter(m => m.activa);

            if (metasActivas.length === 0) {
                container.innerHTML = '<p>No hay metas de credito definidas</p>';
                return;
            }

            const scoreActual = await api.obtenerScoreActual();
            const score = scoreActual.score.score;

            container.innerHTML = metasActivas.map(meta => {
                const progreso = ((score - (meta.score_actual || score)) / (meta.score_objetivo - (meta.score_actual || score))) * 100;
                const progresoFinal = Math.max(0, Math.min(100, progreso));

                return `
                    <div class="data-item">
                        <div class="data-item-info" style="flex: 1;">
                            <h4>Meta: ${meta.score_objetivo} puntos</h4>
                            <p>Score actual: ${score} - Faltan: ${Math.max(0, meta.score_objetivo - score)} puntos</p>
                            ${meta.fecha_objetivo ? `<p>Fecha objetivo: ${meta.fecha_objetivo}</p>` : ''}
                            <div class="progress-bar">
                                <div class="progress-fill" style="width: ${progresoFinal}%; background: #10b981"></div>
                            </div>
                            <p style="font-size: 12px; margin-top: 4px;">${progresoFinal.toFixed(1)}% completado</p>
                        </div>
                    </div>
                `;
            }).join('');
        } catch (error) {
            console.error('Error al cargar metas:', error);
        }
    }

    // Formularios
    mostrarFormularioScore() {
        const modal = document.getElementById('modal');
        const modalBody = document.getElementById('modal-body');

        modalBody.innerHTML = `
            <h3>Registrar Score Crediticio</h3>
            <form id="form-score">
                <div class="form-group">
                    <label for="score-valor">Score (300-850)</label>
                    <input type="number" id="score-valor" min="300" max="850" required>
                </div>
                <div class="form-group">
                    <label for="score-fecha">Fecha</label>
                    <input type="date" id="score-fecha" value="${new Date().toISOString().split('T')[0]}" required>
                </div>
                <div class="form-group">
                    <label for="score-nota">Nota (opcional)</label>
                    <textarea id="score-nota" rows="2"></textarea>
                </div>
                <button type="submit" class="btn btn-primary">Registrar</button>
            </form>
        `;

        modal.classList.add('active');

        document.getElementById('form-score').addEventListener('submit', async (e) => {
            e.preventDefault();
            
            const score = parseInt(document.getElementById('score-valor').value);
            const fecha = document.getElementById('score-fecha').value;
            const nota = document.getElementById('score-nota').value;

            try {
                await api.registrarScore(score, fecha, nota);
                this.cerrarModal();
                this.cargarDashboard();
            } catch (error) {
                alert('Error al registrar score: ' + error.message);
            }
        });
    }

    mostrarFormularioPago() {
        api.listarTarjetas().then(response => {
            const modal = document.getElementById('modal');
            const modalBody = document.getElementById('modal-body');

            const tarjetasOptions = response.tarjetas.map(t => 
                `<option value="${t.id}">${t.nombre}</option>`
            ).join('');

            modalBody.innerHTML = `
                <h3>Programar Pago</h3>
                <form id="form-pago-credito">
                    <div class="form-group">
                        <label for="pago-tarjeta">Tarjeta</label>
                        <select id="pago-tarjeta" required>
                            ${tarjetasOptions}
                        </select>
                    </div>
                    <div class="form-group">
                        <label for="pago-fecha">Fecha de Pago</label>
                        <input type="date" id="pago-fecha" required>
                    </div>
                    <div class="form-group">
                        <label for="pago-monto">Monto</label>
                        <input type="number" id="pago-monto" step="0.01" required>
                    </div>
                    <div class="form-group">
                        <label for="pago-nota">Nota (opcional)</label>
                        <input type="text" id="pago-nota">
                    </div>
                    <button type="submit" class="btn btn-primary">Programar</button>
                </form>
            `;

            modal.classList.add('active');

            document.getElementById('form-pago-credito').addEventListener('submit', async (e) => {
                e.preventDefault();
                
                const tarjeta_id = parseInt(document.getElementById('pago-tarjeta').value);
                const fecha_pago = document.getElementById('pago-fecha').value;
                const monto = parseFloat(document.getElementById('pago-monto').value);
                const nota = document.getElementById('pago-nota').value;

                try {
                    await api.programarPago(tarjeta_id, fecha_pago, monto, nota);
                    this.cerrarModal();
                    this.cargarPagosProgramados();
                } catch (error) {
                    alert('Error al programar pago: ' + error.message);
                }
            });
        });
    }

    mostrarFormularioMeta() {
        const modal = document.getElementById('modal');
        const modalBody = document.getElementById('modal-body');

        modalBody.innerHTML = `
            <h3>Nueva Meta de Credito</h3>
            <form id="form-meta-credito">
                <div class="form-group">
                    <label for="meta-score">Score Objetivo (300-850)</label>
                    <input type="number" id="meta-score" min="300" max="850" required>
                </div>
                <div class="form-group">
                    <label for="meta-fecha">Fecha Objetivo (opcional)</label>
                    <input type="date" id="meta-fecha">
                </div>
                <button type="submit" class="btn btn-primary">Crear Meta</button>
            </form>
        `;

        modal.classList.add('active');

        document.getElementById('form-meta-credito').addEventListener('submit', async (e) => {
            e.preventDefault();
            
            const score_objetivo = parseInt(document.getElementById('meta-score').value);
            const fecha_objetivo = document.getElementById('meta-fecha').value || null;

            try {
                await api.crearMetaCredito(score_objetivo, fecha_objetivo);
                this.cerrarModal();
                this.cargarMetas();
            } catch (error) {
                alert('Error al crear meta: ' + error.message);
            }
        });
    }

    mostrarCalculadora() {
        api.listarTarjetas().then(response => {
            const modal = document.getElementById('modal');
            const modalBody = document.getElementById('modal-body');

            const tarjetasOptions = response.tarjetas.map(t => 
                `<option value="${t.id}">${t.nombre} (Saldo: $${t.saldo_actual})</option>`
            ).join('');

            modalBody.innerHTML = `
                <h3>Calculadora de Impacto de Pago</h3>
                <form id="form-calculadora">
                    <div class="form-group">
                        <label for="calc-tarjeta">Tarjeta</label>
                        <select id="calc-tarjeta" required>
                            ${tarjetasOptions}
                        </select>
                    </div>
                    <div class="form-group">
                        <label for="calc-monto">Monto del Pago</label>
                        <input type="number" id="calc-monto" step="0.01" required>
                    </div>
                    <button type="submit" class="btn btn-primary">Calcular Impacto</button>
                </form>
                <div id="resultado-calculadora" style="margin-top: 20px;"></div>
            `;

            modal.classList.add('active');

            document.getElementById('form-calculadora').addEventListener('submit', async (e) => {
                e.preventDefault();
                
                const tarjeta_id = parseInt(document.getElementById('calc-tarjeta').value);
                const monto_pago = parseFloat(document.getElementById('calc-monto').value);

                try {
                    const response = await api.calcularImpactoPago(tarjeta_id, monto_pago);
                    const sim = response.simulacion;

                    document.getElementById('resultado-calculadora').innerHTML = `
                        <div class="section" style="background: var(--background); padding: 16px; border-radius: 8px;">
                            <h4>Resultado de la Simulacion</h4>
                            <p><strong>Saldo actual:</strong> $${sim.saldo_actual.toFixed(2)}</p>
                            <p><strong>Saldo nuevo:</strong> $${sim.saldo_nuevo.toFixed(2)}</p>
                            <p><strong>Utilizacion actual:</strong> ${sim.utilizacion_actual}</p>
                            <p><strong>Utilizacion nueva:</strong> ${sim.utilizacion_nueva}</p>
                            <div class="alert alert-success" style="margin-top: 12px;">
                                <h4>${sim.impacto_score}</h4>
                                <p>${sim.mensaje}</p>
                                <p><em>${sim.recomendacion}</em></p>
                            </div>
                        </div>
                    `;
                } catch (error) {
                    alert('Error al calcular impacto: ' + error.message);
                }
            });
        });
    }

    mostrarFormularioConsulta() {
        const modal = document.getElementById('modal');
        const modalBody = document.getElementById('modal-body');

        modalBody.innerHTML = `
            <h3>Registrar Consulta de Credito</h3>
            <form id="form-consulta">
                <div class="form-group">
                    <label for="consulta-fecha">Fecha</label>
                    <input type="date" id="consulta-fecha" value="${new Date().toISOString().split('T')[0]}" required>
                </div>
                <div class="form-group">
                    <label for="consulta-tipo">Tipo de Consulta</label>
                    <select id="consulta-tipo" required>
                        <option value="tarjeta_credito">Tarjeta de Credito</option>
                        <option value="prestamo_personal">Prestamo Personal</option>
                        <option value="prestamo_auto">Prestamo Automotriz</option>
                        <option value="hipoteca">Hipoteca</option>
                        <option value="consulta_propia">Consulta Propia</option>
                        <option value="otro">Otro</option>
                    </select>
                </div>
                <div class="form-group">
                    <label for="consulta-entidad">Entidad</label>
                    <input type="text" id="consulta-entidad">
                </div>
                <div class="form-group">
                    <label for="consulta-impacto">Impacto</label>
                    <select id="consulta-impacto">
                        <option value="suave">Suave (soft inquiry)</option>
                        <option value="duro">Duro (hard inquiry)</option>
                    </select>
                </div>
                <button type="submit" class="btn btn-primary">Registrar</button>
            </form>
        `;

        modal.classList.add('active');

        document.getElementById('form-consulta').addEventListener('submit', async (e) => {
            e.preventDefault();
            
            const fecha_consulta = document.getElementById('consulta-fecha').value;
            const tipo_consulta = document.getElementById('consulta-tipo').value;
            const entidad = document.getElementById('consulta-entidad').value;
            const impacto = document.getElementById('consulta-impacto').value;

            try {
                await api.registrarConsulta(fecha_consulta, tipo_consulta, entidad, impacto);
                this.cerrarModal();
                alert('Consulta registrada exitosamente');
            } catch (error) {
                alert('Error al registrar consulta: ' + error.message);
            }
        });
    }

    // Utilidades
    formatFactorName(factor) {
        const nombres = {
            'historial_pagos': 'Historial de Pagos',
            'utilizacion_credito': 'Utilizacion de Credito',
            'tiempo_historial': 'Tiempo de Historial',
            'diversificacion': 'Diversificacion',
            'consultas_recientes': 'Consultas Recientes'
        };
        return nombres[factor] || factor;
    }

    diasHastaFecha(fecha) {
        const hoy = new Date();
        const futuro = new Date(fecha);
        const diff = futuro - hoy;
        return Math.ceil(diff / (1000 * 60 * 60 * 24));
    }

    cerrarModal() {
        document.getElementById('modal').classList.remove('active');
    }
}

window.credito = new Credito();
