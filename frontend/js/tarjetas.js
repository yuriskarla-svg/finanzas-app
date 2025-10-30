// Gestion de tarjetas de credito
class Tarjetas {
    constructor() {
        this.init();
    }

    init() {
        document.getElementById('btn-nueva-tarjeta').addEventListener('click', () => this.mostrarFormulario());
    }

    async cargarLista() {
        try {
            const response = await api.listarTarjetas();
            this.renderLista(response.tarjetas);
        } catch (error) {
            console.error('Error al cargar tarjetas:', error);
        }
    }

    renderLista(tarjetas) {
        const container = document.getElementById('tarjetas-list');
        
        if (tarjetas.length === 0) {
            container.innerHTML = '<p>No hay tarjetas registradas</p>';
            return;
        }

        container.innerHTML = tarjetas.map(tarjeta => {
            const porcentaje = parseFloat(tarjeta.porcentaje_uso);
            const colorBarra = porcentaje > 80 ? '#ef4444' : porcentaje > 50 ? '#f59e0b' : '#10b981';

            return `
                <div class="card">
                    <h3>${tarjeta.nombre}</h3>
                    <div class="card-info">
                        <p>Limite: $${parseFloat(tarjeta.limite).toFixed(2)}</p>
                        <p>Saldo: $${parseFloat(tarjeta.saldo_actual).toFixed(2)}</p>
                        <p>Disponible: $${parseFloat(tarjeta.credito_disponible).toFixed(2)}</p>
                        <p>Tasa: ${tarjeta.tasa_interes}%</p>
                        <div class="progress-bar">
                            <div class="progress-fill" style="width: ${porcentaje}%; background: ${colorBarra}"></div>
                        </div>
                        <p style="font-size: 12px; margin-top: 4px;">${porcentaje.toFixed(1)}% utilizado</p>
                    </div>
                    <div class="card-actions">
                        <button class="btn btn-success" onclick="tarjetas.registrarPago(${tarjeta.id})">Pago</button>
                        <button class="btn btn-warning" onclick="tarjetas.registrarCargo(${tarjeta.id})">Cargo</button>
                        <button class="btn btn-secondary" onclick="tarjetas.editar(${tarjeta.id})">Editar</button>
                        <button class="btn btn-danger" onclick="tarjetas.eliminar(${tarjeta.id})">Eliminar</button>
                    </div>
                </div>
            `;
        }).join('');
    }

    mostrarFormulario(tarjeta = null) {
        const modal = document.getElementById('modal');
        const modalBody = document.getElementById('modal-body');

        modalBody.innerHTML = `
            <h3>${tarjeta ? 'Editar' : 'Nueva'} Tarjeta</h3>
            <form id="form-tarjeta">
                <div class="form-group">
                    <label for="tarjeta-nombre">Nombre</label>
                    <input type="text" id="tarjeta-nombre" value="${tarjeta?.nombre || ''}" required>
                </div>
                <div class="form-group">
                    <label for="tarjeta-limite">Limite</label>
                    <input type="number" id="tarjeta-limite" step="0.01" value="${tarjeta?.limite || ''}" required>
                </div>
                <div class="form-group">
                    <label for="tarjeta-saldo">Saldo Actual</label>
                    <input type="number" id="tarjeta-saldo" step="0.01" value="${tarjeta?.saldo_actual || 0}" required>
                </div>
                <div class="form-group">
                    <label for="tarjeta-tasa">Tasa de Interes (%)</label>
                    <input type="number" id="tarjeta-tasa" step="0.01" value="${tarjeta?.tasa_interes || 0}" required>
                </div>
                <div class="form-group">
                    <label for="tarjeta-corte">Dia de Corte</label>
                    <input type="number" id="tarjeta-corte" min="1" max="31" value="${tarjeta?.fecha_corte || ''}">
                </div>
                <button type="submit" class="btn btn-primary">${tarjeta ? 'Actualizar' : 'Crear'}</button>
            </form>
        `;

        modal.classList.add('active');

        document.getElementById('form-tarjeta').addEventListener('submit', (e) => {
            e.preventDefault();
            if (tarjeta) {
                this.actualizar(tarjeta.id);
            } else {
                this.crear();
            }
        });
    }

    async crear() {
        const data = {
            nombre: document.getElementById('tarjeta-nombre').value,
            limite: parseFloat(document.getElementById('tarjeta-limite').value),
            saldo_actual: parseFloat(document.getElementById('tarjeta-saldo').value),
            tasa_interes: parseFloat(document.getElementById('tarjeta-tasa').value),
            fecha_corte: document.getElementById('tarjeta-corte').value || null
        };

        try {
            await api.crearTarjeta(data);
            this.cerrarModal();
            this.cargarLista();
            if (window.dashboard) window.dashboard.load();
        } catch (error) {
            alert('Error al crear tarjeta: ' + error.message);
        }
    }

    async editar(id) {
        try {
            const response = await api.obtenerTarjeta(id);
            this.mostrarFormulario(response.tarjeta);
        } catch (error) {
            alert('Error al obtener tarjeta: ' + error.message);
        }
    }

    async actualizar(id) {
        const data = {
            nombre: document.getElementById('tarjeta-nombre').value,
            limite: parseFloat(document.getElementById('tarjeta-limite').value),
            saldo_actual: parseFloat(document.getElementById('tarjeta-saldo').value),
            tasa_interes: parseFloat(document.getElementById('tarjeta-tasa').value),
            fecha_corte: document.getElementById('tarjeta-corte').value || null
        };

        try {
            await api.actualizarTarjeta(id, data);
            this.cerrarModal();
            this.cargarLista();
            if (window.dashboard) window.dashboard.load();
        } catch (error) {
            alert('Error al actualizar tarjeta: ' + error.message);
        }
    }

    async eliminar(id) {
        if (!confirm('Estas seguro de eliminar esta tarjeta?')) return;

        try {
            await api.eliminarTarjeta(id);
            this.cargarLista();
            if (window.dashboard) window.dashboard.load();
        } catch (error) {
            alert('Error al eliminar tarjeta: ' + error.message);
        }
    }

    registrarPago(tarjetaId) {
        const modal = document.getElementById('modal');
        const modalBody = document.getElementById('modal-body');

        modalBody.innerHTML = `
            <h3>Registrar Pago</h3>
            <form id="form-pago">
                <div class="form-group">
                    <label for="pago-monto">Monto del Pago</label>
                    <input type="number" id="pago-monto" step="0.01" required>
                </div>
                <div class="form-group">
                    <label for="pago-fecha">Fecha</label>
                    <input type="date" id="pago-fecha" value="${new Date().toISOString().split('T')[0]}" required>
                </div>
                <div class="form-group">
                    <label for="pago-concepto">Concepto</label>
                    <input type="text" id="pago-concepto">
                </div>
                <button type="submit" class="btn btn-primary">Registrar Pago</button>
            </form>
        `;

        modal.classList.add('active');

        document.getElementById('form-pago').addEventListener('submit', async (e) => {
            e.preventDefault();
            
            const data = {
                tarjeta_id: tarjetaId,
                monto: parseFloat(document.getElementById('pago-monto').value),
                fecha: document.getElementById('pago-fecha').value,
                concepto: document.getElementById('pago-concepto').value
            };

            try {
                await api.registrarPago(data);
                this.cerrarModal();
                this.cargarLista();
                if (window.dashboard) window.dashboard.load();
            } catch (error) {
                alert('Error al registrar pago: ' + error.message);
            }
        });
    }

    registrarCargo(tarjetaId) {
        const modal = document.getElementById('modal');
        const modalBody = document.getElementById('modal-body');

        modalBody.innerHTML = `
            <h3>Registrar Cargo</h3>
            <form id="form-cargo">
                <div class="form-group">
                    <label for="cargo-monto">Monto del Cargo</label>
                    <input type="number" id="cargo-monto" step="0.01" required>
                </div>
                <button type="submit" class="btn btn-primary">Registrar Cargo</button>
            </form>
        `;

        modal.classList.add('active');

        document.getElementById('form-cargo').addEventListener('submit', async (e) => {
            e.preventDefault();
            
            const data = {
                tarjeta_id: tarjetaId,
                monto: parseFloat(document.getElementById('cargo-monto').value)
            };

            try {
                await api.registrarCargo(data);
                this.cerrarModal();
                this.cargarLista();
                if (window.dashboard) window.dashboard.load();
            } catch (error) {
                alert('Error al registrar cargo: ' + error.message);
            }
        });
    }

    cerrarModal() {
        document.getElementById('modal').classList.remove('active');
    }
}

window.tarjetas = new Tarjetas();
