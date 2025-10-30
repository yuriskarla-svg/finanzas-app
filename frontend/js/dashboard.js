// Dashboard principal
class Dashboard {
    constructor() {
        this.charts = {};
    }

    async load() {
        try {
            const fecha = new Date();
            const mes = fecha.getMonth() + 1;
            const anio = fecha.getFullYear();

            // Cargar resumen del mes
            const resumen = await api.obtenerResumenMensual(mes, anio);
            this.updateStats(resumen);

            // Cargar datos para graficos
            const gastos = await api.listarGastos({ mes, anio });
            this.updateCharts(gastos.gastos, resumen.resumen);

            // Cargar alertas
            this.loadAlertas();
        } catch (error) {
            console.error('Error al cargar dashboard:', error);
        }
    }

    updateStats(resumen) {
        document.getElementById('stat-gastos-mes').textContent = 
            `$${(resumen.totales?.total || 0).toFixed(2)}`;
        
        document.getElementById('stat-gastos-fijos').textContent = 
            `$${(resumen.totales?.total_fijos || 0).toFixed(2)}`;
        
        document.getElementById('stat-gastos-variables').textContent = 
            `$${(resumen.totales?.total_variables || 0).toFixed(2)}`;
    }

    async updateCharts(gastos, resumenCategoria) {
        // Grafico de distribucion por categoria
        const categorias = {};
        resumenCategoria.forEach(item => {
            if (!categorias[item.categoria]) {
                categorias[item.categoria] = 0;
            }
            categorias[item.categoria] += parseFloat(item.total);
        });

        this.createPieChart('chart-gastos-categoria', categorias);

        // Grafico de tendencia mensual
        const gastosPorMes = await this.getGastosMensuales();
        this.createLineChart('chart-tendencia-mensual', gastosPorMes);

        // Actualizar total de ahorro
        const metas = await api.listarMetas();
        const totalAhorro = metas.metas.reduce((sum, m) => sum + parseFloat(m.monto_actual), 0);
        document.getElementById('stat-ahorro-total').textContent = `$${totalAhorro.toFixed(2)}`;
    }

    async getGastosMensuales() {
        const meses = [];
        const totales = [];
        const fecha = new Date();

        for (let i = 5; i >= 0; i--) {
            const d = new Date(fecha.getFullYear(), fecha.getMonth() - i, 1);
            const mes = d.getMonth() + 1;
            const anio = d.getFullYear();

            try {
                const resumen = await api.obtenerResumenMensual(mes, anio);
                meses.push(`${mes}/${anio}`);
                totales.push(resumen.totales?.total || 0);
            } catch (error) {
                meses.push(`${mes}/${anio}`);
                totales.push(0);
            }
        }

        return { meses, totales };
    }

    createPieChart(canvasId, data) {
        const ctx = document.getElementById(canvasId);
        
        if (this.charts[canvasId]) {
            this.charts[canvasId].destroy();
        }

        this.charts[canvasId] = new Chart(ctx, {
            type: 'pie',
            data: {
                labels: Object.keys(data),
                datasets: [{
                    data: Object.values(data),
                    backgroundColor: [
                        '#2563eb', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6',
                        '#ec4899', '#14b8a6', '#f97316', '#06b6d4', '#84cc16'
                    ]
                }]
            },
            options: {
                responsive: true,
                plugins: {
                    legend: {
                        position: 'bottom'
                    }
                }
            }
        });
    }

    createLineChart(canvasId, data) {
        const ctx = document.getElementById(canvasId);
        
        if (this.charts[canvasId]) {
            this.charts[canvasId].destroy();
        }

        this.charts[canvasId] = new Chart(ctx, {
            type: 'line',
            data: {
                labels: data.meses,
                datasets: [{
                    label: 'Gastos Mensuales',
                    data: data.totales,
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
                        beginAtZero: true
                    }
                }
            }
        });
    }

    async loadAlertas() {
        const container = document.getElementById('alertas-container');
        const alertas = [];

        try {
            // Detectar anomalias
            const fecha = new Date();
            const anomalias = await api.detectarAnomalias(fecha.getMonth() + 1, fecha.getFullYear());
            
            if (anomalias.anomalias.length > 0) {
                anomalias.anomalias.forEach(a => {
                    alertas.push({
                        tipo: 'warning',
                        mensaje: `Gasto inusual detectado en ${a.gasto.categoria}: $${a.gasto.monto} (${a.desviacion} del promedio)`
                    });
                });
            }

            // Verificar tarjetas cerca del limite
            const tarjetas = await api.listarTarjetas();
            tarjetas.tarjetas.forEach(t => {
                if (parseFloat(t.porcentaje_uso) > 80) {
                    alertas.push({
                        tipo: 'danger',
                        mensaje: `Tarjeta ${t.nombre} al ${t.porcentaje_uso}% de su limite`
                    });
                }
            });

            // Mostrar alertas
            if (alertas.length === 0) {
                container.innerHTML = '<div class="alert alert-success">No hay alertas financieras</div>';
            } else {
                container.innerHTML = alertas.map(a => 
                    `<div class="alert alert-${a.tipo}">${a.mensaje}</div>`
                ).join('');
            }
        } catch (error) {
            console.error('Error al cargar alertas:', error);
            container.innerHTML = '<div class="alert alert-info">No hay alertas disponibles</div>';
        }
    }
}

window.dashboard = new Dashboard();
