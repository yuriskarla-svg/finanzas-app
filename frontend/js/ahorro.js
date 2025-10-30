// Gestion de ahorro
class Ahorro {
    constructor() {
        this.init();
    }

    init() {
        // Tabs de ahorro
        const tabs = document.querySelectorAll('.ahorro-tabs .tab-btn');
        tabs.forEach(btn => {
            btn.addEventListener('click', () => {
                const tab = btn.dataset.tab;
                this.switchTab(tab);
            });
        });

        // Botones
        document.getElementById('btn-nueva-meta').addEventListener('click', () => this.mostrarFormularioMeta());
        document.getElementById('btn-nuevo-plan').addEventListener('click', () => this.mostrarFormularioPlan());
        document.getElementById('filter-tipo-meta').addEventListener('change', () => this.cargarMetas());
    }

    switchTab(tab) {
        document.querySelectorAll('.ahorro-tabs .tab-btn').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.tab === tab);
        });

        document.querySelectorAll('.ahorro-section').forEach(section => {
            section.classList.toggle('active', section.id === `${tab}-section`);
        });

        if (tab === 'metas') {
            this.cargarMetas();
        } else {
            this.cargarPlanes();
        }
    }

    async cargarMetas() {
        const tipoPlazo = document.getElementById('filter-tipo-meta').value;
        
        try {
            const response = await api.listarMetas(tipoPlazo);
            this.renderMetas(response.metas);
        } catch (error) {
            console.error('Error al cargar metas:', error);
        }
    }

    renderMetas(metas) {
        const container = document.getElementById('metas-list');
        
        if (metas.length === 0) {
            container.innerHTML = '<p>No hay metas de ahorro registradas</p>';
            return;
        }

        container.innerHTML = metas.map(meta => {
            const progreso = parseFloat(meta.progreso);
            const colorBarra = progreso >= 100 ? '#10b981' : progreso >= 50 ? '#f59e0b' : '#2563eb';

            return `
                <div class="data-item">
                    <div class="data-item-info" style="flex: 1;">
                        <h4>${meta.nombre}</h4>
                        <p>Objetivo: $${parseFloat(meta.monto_objetivo).toFixed(2)} - Actual: $${parseFloat(meta.monto_actual).toFixed(2)}</p>
                        <p>Plazo: ${this.formatTipoPlazo(meta.tipo_plazo)} ${meta.fecha_objetivo ? `- Fecha: ${meta.fecha_objetivo}` : ''}</p>
                        <div class="progress-bar">
                            <div class="progress-fill" style="width: ${Math.min(progreso, 100)}%; background: ${colorBarra}"></div>
                        </div>
                        <p style="font-size: 12px; margin-top: 4px;">${progreso.toFixed(1)}% completado - Falta: $${parseFloat(meta.faltante).toFixed(2)}</p>
                    </div>
                    <div class="data-item-actions">
                        <button class="btn btn-secondary" onclick="ahorro.editarMeta(${meta.id})">Editar</button>
                        <button class="btn btn-danger" onclick="ahorro.eliminarMeta(${meta.id})">Eliminar</button>
                    </div>
                </div>
            `;
        }).join('');
    }

    async cargarPlanes() {
        try {
            const response = await api.listarPlanes();
            this.renderPlanes(response.planes);
        } catch (error) {
            console.error('Error al cargar planes:', error);
        }
    }

    renderPlanes(planes) {
        const container = document.getElementById('planes-list');
        
        if (planes.length === 0) {
            container.innerHTML = '<p>No hay planes de ahorro registrados</p>';
            return;
        }

        container.innerHTML = planes.map(plan => `
            <div class="data-item">
                <div class="data-item-info">
                    <h4>${plan.nombre} ${plan.activo ? '<span style="color: #10b981;">(Activo)</span>' : '<span style="color: #64748b;">(Inactivo)</span>'}</h4>
                    <p>${plan.descripcion || 'Sin descripcion'}</p>
                    <p>Monto mensual: $${parseFloat(plan.monto_mensual).toFixed(2)}</p>
                    <p>Plazo: ${this.formatTipoPlazo(plan.tipo_plazo)} - Inicio: ${plan.fecha_inicio}</p>
                </div>
                <div class="data-item-actions">
                    <button class="btn btn-secondary" onclick="ahorro.editarPlan(${plan.id})">Editar</button>
                    <button class="btn btn-danger" onclick="ahorro.eliminarPlan(${plan.id})">Eliminar</button>
                </div>
            </div>
        `).join('');
    }

    mostrarFormularioMeta(meta = null) {
        const modal = document.getElementById('modal');
        const modalBody = document.getElementById('modal-body');

        modalBody.innerHTML = `
            <h3>${meta ? 'Editar' : 'Nueva'} Meta de Ahorro</h3>
            <form id="form-meta">
                <div class="form-group">
                    <label for="meta-nombre">Nombre</label>
                    <input type="text" id="meta-nombre" value="${meta?.nombre || ''}" required>
                </div>
                <div class="form-group">
                    <label for="meta-objetivo">Monto Objetivo</label>
                    <input type="number" id="meta-objetivo" step="0.01" value="${meta?.monto_objetivo || ''}" required>
                </div>
                <div class="form-group">
                    <label for="meta-actual">Monto Actual</label>
                    <input type="number" id="meta-actual" step="0.01" value="${meta?.monto_actual || 0}" required>
                </div>
                <div class="form-group">
                    <label for="meta-fecha">Fecha Objetivo</label>
                    <input type="date" id="meta-fecha" value="${meta?.fecha_objetivo || ''}">
                </div>
                <div class="form-group">
                    <label for="meta-tipo">Tipo de Plazo</label>
                    <select id="meta-tipo" required>
                        <option value="corto" ${meta?.tipo_plazo === 'corto' ? 'selected' : ''}>Corto Plazo (0-6 meses)</option>
                        <option value="mediano" ${meta?.tipo_plazo === 'mediano' ? 'selected' : ''}>Mediano Plazo (6-24 meses)</option>
                        <option value="largo" ${meta?.tipo_plazo === 'largo' ? 'selected' : ''}>Largo Plazo (24+ meses)</option>
                    </select>
                </div>
                <button type="submit" class="btn btn-primary">${meta ? 'Actualizar' : 'Crear'}</button>
            </form>
        `;

        modal.classList.add('active');

        document.getElementById('form-meta').addEventListener('submit', (e) => {
            e.preventDefault();
            if (meta) {
                this.actualizarMeta(meta.id);
            } else {
                this.crearMeta();
            }
        });
    }

    async crearMeta() {
        const data = {
            nombre: document.getElementById('meta-nombre').value,
            monto_objetivo: parseFloat(document.getElementById('meta-objetivo').value),
            monto_actual: parseFloat(document.getElementById('meta-actual').value),
            fecha_objetivo: document.getElementById('meta-fecha').value || null,
            tipo_plazo: document.getElementById('meta-tipo').value
        };

        try {
            await api.crearMeta(data);
            this.cerrarModal();
            this.cargarMetas();
            if (window.dashboard) window.dashboard.load();
        } catch (error) {
            alert('Error al crear meta: ' + error.message);
        }
    }

    async editarMeta(id) {
        try {
            const response = await api.listarMetas();
            const meta = response.metas.find(m => m.id === id);
            if (meta) {
                this.mostrarFormularioMeta(meta);
            }
        } catch (error) {
            alert('Error al obtener meta: ' + error.message);
        }
    }

    async actualizarMeta(id) {
        const data = {
            nombre: document.getElementById('meta-nombre').value,
            monto_objetivo: parseFloat(document.getElementById('meta-objetivo').value),
            monto_actual: parseFloat(document.getElementById('meta-actual').value),
            fecha_objetivo: document.getElementById('meta-fecha').value || null,
            tipo_plazo: document.getElementById('meta-tipo').value
        };

        try {
            await api.actualizarMeta(id, data);
            this.cerrarModal();
            this.cargarMetas();
            if (window.dashboard) window.dashboard.load();
        } catch (error) {
            alert('Error al actualizar meta: ' + error.message);
        }
    }

    async eliminarMeta(id) {
        if (!confirm('Estas seguro de eliminar esta meta?')) return;

        try {
            await api.eliminarMeta(id);
            this.cargarMetas();
            if (window.dashboard) window.dashboard.load();
        } catch (error) {
            alert('Error al eliminar meta: ' + error.message);
        }
    }

    mostrarFormularioPlan(plan = null) {
        const modal = document.getElementById('modal');
        const modalBody = document.getElementById('modal-body');

        modalBody.innerHTML = `
            <h3>${plan ? 'Editar' : 'Nuevo'} Plan de Ahorro</h3>
            <form id="form-plan">
                <div class="form-group">
                    <label for="plan-nombre">Nombre</label>
                    <input type="text" id="plan-nombre" value="${plan?.nombre || ''}" required>
                </div>
                <div class="form-group">
                    <label for="plan-descripcion">Descripcion</label>
                    <textarea id="plan-descripcion" rows="3">${plan?.descripcion || ''}</textarea>
                </div>
                <div class="form-group">
                    <label for="plan-monto">Monto Mensual</label>
                    <input type="number" id="plan-monto" step="0.01" value="${plan?.monto_mensual || ''}" required>
                </div>
                <div class="form-group">
                    <label for="plan-tipo">Tipo de Plazo</label>
                    <select id="plan-tipo" required>
                        <option value="corto" ${plan?.tipo_plazo === 'corto' ? 'selected' : ''}>Corto Plazo</option>
                        <option value="mediano" ${plan?.tipo_plazo === 'mediano' ? 'selected' : ''}>Mediano Plazo</option>
                        <option value="largo" ${plan?.tipo_plazo === 'largo' ? 'selected' : ''}>Largo Plazo</option>
                    </select>
                </div>
                <div class="form-group">
                    <label for="plan-fecha">Fecha de Inicio</label>
                    <input type="date" id="plan-fecha" value="${plan?.fecha_inicio || new Date().toISOString().split('T')[0]}" required>
                </div>
                ${plan ? `
                <div class="form-group">
                    <label for="plan-activo">Estado</label>
                    <select id="plan-activo" required>
                        <option value="1" ${plan.activo ? 'selected' : ''}>Activo</option>
                        <option value="0" ${!plan.activo ? 'selected' : ''}>Inactivo</option>
                    </select>
                </div>
                ` : ''}
                <button type="submit" class="btn btn-primary">${plan ? 'Actualizar' : 'Crear'}</button>
            </form>
        `;

        modal.classList.add('active');

        document.getElementById('form-plan').addEventListener('submit', (e) => {
            e.preventDefault();
            if (plan) {
                this.actualizarPlan(plan.id);
            } else {
                this.crearPlan();
            }
        });
    }

    async crearPlan() {
        const data = {
            nombre: document.getElementById('plan-nombre').value,
            descripcion: document.getElementById('plan-descripcion').value,
            monto_mensual: parseFloat(document.getElementById('plan-monto').value),
            tipo_plazo: document.getElementById('plan-tipo').value,
            fecha_inicio: document.getElementById('plan-fecha').value
        };

        try {
            await api.crearPlan(data);
            this.cerrarModal();
            this.cargarPlanes();
        } catch (error) {
            alert('Error al crear plan: ' + error.message);
        }
    }

    async editarPlan(id) {
        try {
            const response = await api.listarPlanes();
            const plan = response.planes.find(p => p.id === id);
            if (plan) {
                this.mostrarFormularioPlan(plan);
            }
        } catch (error) {
            alert('Error al obtener plan: ' + error.message);
        }
    }

    async actualizarPlan(id) {
        const data = {
            nombre: document.getElementById('plan-nombre').value,
            descripcion: document.getElementById('plan-descripcion').value,
            monto_mensual: parseFloat(document.getElementById('plan-monto').value),
            tipo_plazo: document.getElementById('plan-tipo').value,
            activo: parseInt(document.getElementById('plan-activo').value)
        };

        try {
            await api.actualizarPlan(id, data);
            this.cerrarModal();
            this.cargarPlanes();
        } catch (error) {
            alert('Error al actualizar plan: ' + error.message);
        }
    }

    async eliminarPlan(id) {
        if (!confirm('Estas seguro de eliminar este plan?')) return;

        try {
            await api.eliminarPlan(id);
            this.cargarPlanes();
        } catch (error) {
            alert('Error al eliminar plan: ' + error.message);
        }
    }

    formatTipoPlazo(tipo) {
        const tipos = {
            'corto': 'Corto Plazo',
            'mediano': 'Mediano Plazo',
            'largo': 'Largo Plazo'
        };
        return tipos[tipo] || tipo;
    }

    cerrarModal() {
        document.getElementById('modal').classList.remove('active');
    }
}

window.ahorro = new Ahorro();
