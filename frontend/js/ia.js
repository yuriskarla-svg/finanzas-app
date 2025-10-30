// IA Predictiva
class IA {
    constructor() {
        this.init();
    }

    init() {
        document.getElementById('btn-predecir-gastos').addEventListener('click', () => this.predecirGastos());
        document.getElementById('btn-detectar-anomalias').addEventListener('click', () => this.detectarAnomalias());
        document.getElementById('btn-sugerir-ahorro').addEventListener('click', () => this.sugerirAhorro());
        document.getElementById('btn-predecir-tarjetas').addEventListener('click', () => this.predecirTarjetas());
        document.getElementById('btn-analizar-tendencias').addEventListener('click', () => this.analizarTendencias());
    }

    async predecirGastos() {
        const container = document.getElementById('ia-results');
        container.innerHTML = '<p>Analizando datos y generando predicciones...</p>';

        try {
            const response = await api.predecirGastos('', 3);
            
            let html = `
                <div class="section">
                    <h3>Prediccion de Gastos Futuros</h3>
                    <p><strong>Confianza:</strong> ${response.confianza}</p>
                    <p>${response.mensaje}</p>
                    
                    <h4>Predicciones:</h4>
                    <table style="width: 100%; border-collapse: collapse;">
                        <thead>
                            <tr style="background: var(--background);">
                                <th style="padding: 12px; text-align: left;">Mes</th>
                                <th style="padding: 12px; text-align: right;">Monto Predicho</th>
                            </tr>
                        </thead>
                        <tbody>
            `;

            response.predicciones.forEach(pred => {
                html += `
                    <tr>
                        <td style="padding: 12px; border-top: 1px solid var(--border-color);">Mes +${pred.mes}</td>
                        <td style="padding: 12px; border-top: 1px solid var(--border-color); text-align: right;">$${pred.monto_predicho}</td>
                    </tr>
                `;
            });

            html += `
                        </tbody>
                    </table>
                    
                    <h4 style="margin-top: 24px;">Historial (base de prediccion):</h4>
                    <div style="max-height: 200px; overflow-y: auto;">
            `;

            response.historial.forEach(h => {
                html += `<p>${h.mes}: $${parseFloat(h.total).toFixed(2)} (${h.categoria})</p>`;
            });

            html += `</div></div>`;
            
            container.innerHTML = html;
        } catch (error) {
            container.innerHTML = `<div class="alert alert-danger">${error.message}</div>`;
        }
    }

    async detectarAnomalias() {
        const container = document.getElementById('ia-results');
        container.innerHTML = '<p>Detectando anomalias en gastos...</p>';

        try {
            const fecha = new Date();
            const response = await api.detectarAnomalias(fecha.getMonth() + 1, fecha.getFullYear());
            
            let html = `
                <div class="section">
                    <h3>Deteccion de Anomalias</h3>
                    <p><strong>Total de anomalias detectadas:</strong> ${response.total_anomalias}</p>
                    <p>${response.mensaje}</p>
            `;

            if (response.anomalias.length > 0) {
                html += '<div style="margin-top: 20px;">';
                response.anomalias.forEach(a => {
                    html += `
                        <div class="alert alert-warning" style="margin-bottom: 12px;">
                            <h4>${a.tipo === 'gasto_inusual_alto' ? 'Gasto Anormalmente Alto' : 'Gasto Anormalmente Bajo'}</h4>
                            <p><strong>${a.gasto.categoria}</strong> - $${a.gasto.monto}</p>
                            <p>Fecha: ${a.gasto.fecha}</p>
                            <p>Promedio historico: $${a.promedio_historico}</p>
                            <p>Desviacion: ${a.desviacion}</p>
                            ${a.gasto.descripcion ? `<p>Descripcion: ${a.gasto.descripcion}</p>` : ''}
                        </div>
                    `;
                });
                html += '</div>';
            } else {
                html += '<div class="alert alert-success">No se detectaron anomalias en tus gastos del mes actual.</div>';
            }

            html += '</div>';
            container.innerHTML = html;
        } catch (error) {
            container.innerHTML = `<div class="alert alert-danger">${error.message}</div>`;
        }
    }

    async sugerirAhorro() {
        const container = document.getElementById('ia-results');
        container.innerHTML = '<p>Generando sugerencias personalizadas...</p>';

        try {
            const response = await api.sugerirAhorro();
            
            let html = `
                <div class="section">
                    <h3>Sugerencias de Ahorro Inteligentes</h3>
                    <p>${response.mensaje}</p>
                    
                    <div style="background: var(--background); padding: 16px; border-radius: 8px; margin: 20px 0;">
                        <h4>Analisis Financiero:</h4>
                        <p>Promedio de gastos mensual: $${response.analisis.promedio_gastos_mensual}</p>
                        <p>Ingreso estimado: $${response.analisis.ingreso_estimado}</p>
                        <p>Ahorro mensual sugerido: $${response.analisis.ahorro_mensual_sugerido}</p>
                        <p>Ahorro actual: $${response.analisis.ahorro_actual}</p>
                    </div>
                    
                    <h4>Metas Sugeridas:</h4>
                    <div style="display: grid; gap: 16px; margin-top: 16px;">
            `;

            response.sugerencias.forEach(sug => {
                const colorPrioridad = sug.prioridad === 'alta' ? '#ef4444' : sug.prioridad === 'media' ? '#f59e0b' : '#10b981';
                html += `
                    <div class="card" style="background: ${colorPrioridad};">
                        <h4>${sug.nombre}</h4>
                        <p><strong>Monto sugerido:</strong> $${sug.monto_sugerido.toFixed(2)}</p>
                        <p><strong>Plazo:</strong> ${sug.tipo_plazo}</p>
                        <p>${sug.descripcion}</p>
                        <p><strong>Prioridad:</strong> ${sug.prioridad.toUpperCase()}</p>
                    </div>
                `;
            });

            html += '</div></div>';
            container.innerHTML = html;
        } catch (error) {
            container.innerHTML = `<div class="alert alert-danger">${error.message}</div>`;
        }
    }

    async predecirTarjetas() {
        const container = document.getElementById('ia-results');
        container.innerHTML = '<p>Proyectando saldos de tarjetas...</p>';

        try {
            const response = await api.predecirTarjetas();
            
            let html = `
                <div class="section">
                    <h3>Prediccion de Saldos de Tarjetas</h3>
                    <p>${response.mensaje}</p>
                    <div style="display: grid; gap: 20px; margin-top: 20px;">
            `;

            response.predicciones.forEach(pred => {
                html += `
                    <div style="background: var(--background); padding: 20px; border-radius: 8px;">
                        <h4>${pred.tarjeta}</h4>
                        <p><strong>Saldo actual:</strong> $${parseFloat(pred.saldo_actual).toFixed(2)}</p>
                        <p><strong>Promedio de pago mensual:</strong> $${pred.promedio_pago_mensual}</p>
                        
                        <h5 style="margin-top: 16px;">Proyeccion:</h5>
                        <table style="width: 100%; border-collapse: collapse;">
                            <thead>
                                <tr style="background: var(--surface);">
                                    <th style="padding: 8px; text-align: left;">Mes</th>
                                    <th style="padding: 8px; text-align: right;">Saldo Proyectado</th>
                                    <th style="padding: 8px; text-align: right;">Credito Disponible</th>
                                </tr>
                            </thead>
                            <tbody>
                `;

                pred.proyeccion.forEach(p => {
                    html += `
                        <tr>
                            <td style="padding: 8px; border-top: 1px solid var(--border-color);">Mes +${p.mes}</td>
                            <td style="padding: 8px; border-top: 1px solid var(--border-color); text-align: right;">$${p.saldo_proyectado}</td>
                            <td style="padding: 8px; border-top: 1px solid var(--border-color); text-align: right;">$${p.credito_disponible}</td>
                        </tr>
                    `;
                });

                html += `
                            </tbody>
                        </table>
                    </div>
                `;
            });

            html += '</div></div>';
            container.innerHTML = html;
        } catch (error) {
            container.innerHTML = `<div class="alert alert-danger">${error.message}</div>`;
        }
    }

    async analizarTendencias() {
        const container = document.getElementById('ia-results');
        container.innerHTML = '<p>Analizando tendencias financieras...</p>';

        try {
            const response = await api.analizarTendencias(6);
            
            let html = `
                <div class="section">
                    <h3>Analisis de Tendencias Financieras</h3>
                    <p>${response.mensaje}</p>
                    
                    <div class="alert alert-${response.tendencia_general === 'creciente' ? 'warning' : response.tendencia_general === 'decreciente' ? 'success' : 'info'}" style="margin: 20px 0;">
                        <h4>Tendencia General: ${response.tendencia_general.toUpperCase()}</h4>
                        <p>${response.recomendacion}</p>
                    </div>
                    
                    <h4>Analisis Mensual:</h4>
                    <table style="width: 100%; border-collapse: collapse; margin-top: 16px;">
                        <thead>
                            <tr style="background: var(--background);">
                                <th style="padding: 12px; text-align: left;">Mes</th>
                                <th style="padding: 12px; text-align: right;">Total Gastos</th>
                            </tr>
                        </thead>
                        <tbody>
            `;

            response.analisis_mensual.forEach(a => {
                html += `
                    <tr>
                        <td style="padding: 12px; border-top: 1px solid var(--border-color);">${a.mes}</td>
                        <td style="padding: 12px; border-top: 1px solid var(--border-color); text-align: right;">$${a.total}</td>
                    </tr>
                `;
            });

            html += `
                        </tbody>
                    </table>
                </div>
            `;

            container.innerHTML = html;
        } catch (error) {
            container.innerHTML = `<div class="alert alert-danger">${error.message}</div>`;
        }
    }
}

window.ia = new IA();
