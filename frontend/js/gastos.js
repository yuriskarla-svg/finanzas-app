// Gestion de gastos
class Gastos {
    constructor() {
        this.categorias = [
            'Renta', 'Educacion Propia', 'Educacion Hijos', 'Internet', 'Luz', 
            'Agua', 'Gas', 'Comida', 'Prestamos', 'Tarjetas Credito',
            'Gimnasio', 'Cine', 'Entretenimiento', 'Transporte', 'Salud', 'Ropa', 'Otros'
        ];
        this.init();
    }

    init() {
        document.getElementById('btn-nuevo-gasto').addEventListener('click', () => this.mostrarFormulario());
        document.getElementById('filter-tipo-gasto').addEventListener('change', () => this.cargarLista());
        document.getElementById('filter-categoria-gasto').addEventListener('change', () => this.cargarLista());

        // Poblar filtro de categorias
        const select = document.getElementById('filter-categoria-gasto');
        this.categorias.forEach(cat => {
            const option = document.createElement('option');
            option.value = cat;
            option.textContent = cat;
            select.appendChild(option);
        });
    }

    async cargarLista() {
        const tipo = document.getElementById('filter-tipo-gasto').value;
        const categoria = document.getElementById('filter-categoria-gasto').value;
        
        try {
            const params = {};
            if (tipo) params.tipo = tipo;
            if (categoria) params.categoria = categoria;

            const response = await api.listarGastos(params);
            this.renderLista(response.gastos);
        } catch (error) {
            console.error('Error al cargar gastos:', error);
        }
    }

    renderLista(gastos) {
        const container = document.getElementById('gastos-list');
        
        if (gastos.length === 0) {
            container.innerHTML = '<p>No hay gastos registrados</p>';
            return;
        }

        container.innerHTML = gastos.map(gasto => `
            <div class="data-item">
                <div class="data-item-info">
                    <h4>${gasto.categoria}</h4>
                    <p>${gasto.descripcion || 'Sin descripcion'} - ${gasto.fecha}</p>
                    <p><strong>$${parseFloat(gasto.monto).toFixed(2)}</strong> - ${gasto.tipo === 'fijo' ? 'Fijo' : 'Variable'}</p>
                </div>
                <div class="data-item-actions">
                    <button class="btn btn-secondary" onclick="gastos.editar(${gasto.id})">Editar</button>
                    <button class="btn btn-danger" onclick="gastos.eliminar(${gasto.id})">Eliminar</button>
                </div>
            </div>
        `).join('');
    }

    mostrarFormulario(gasto = null) {
        const modal = document.getElementById('modal');
        const modalBody = document.getElementById('modal-body');

        const categoriasOptions = this.categorias.map(cat => 
            `<option value="${cat}" ${gasto && gasto.categoria === cat ? 'selected' : ''}>${cat}</option>`
        ).join('');

        modalBody.innerHTML = `
            <h3>${gasto ? 'Editar' : 'Nuevo'} Gasto</h3>
            <form id="form-gasto">
                <div class="form-group">
                    <label for="gasto-categoria">Categoria</label>
                    <select id="gasto-categoria" required>
                        ${categoriasOptions}
                    </select>
                </div>
                <div class="form-group">
                    <label for="gasto-monto">Monto</label>
                    <input type="number" id="gasto-monto" step="0.01" value="${gasto?.monto || ''}" required>
                </div>
                <div class="form-group">
                    <label for="gasto-descripcion">Descripcion</label>
                    <input type="text" id="gasto-descripcion" value="${gasto?.descripcion || ''}">
                </div>
                <div class="form-group">
                    <label for="gasto-fecha">Fecha</label>
                    <input type="date" id="gasto-fecha" value="${gasto?.fecha || new Date().toISOString().split('T')[0]}" required>
                </div>
                <div class="form-group">
                    <label for="gasto-tipo">Tipo</label>
                    <select id="gasto-tipo" required>
                        <option value="fijo" ${gasto?.tipo === 'fijo' ? 'selected' : ''}>Fijo</option>
                        <option value="variable" ${gasto?.tipo === 'variable' ? 'selected' : ''}>Variable</option>
                    </select>
                </div>
                <button type="submit" class="btn btn-primary">${gasto ? 'Actualizar' : 'Crear'}</button>
            </form>
        `;

        modal.classList.add('active');

        document.getElementById('form-gasto').addEventListener('submit', (e) => {
            e.preventDefault();
            if (gasto) {
                this.actualizar(gasto.id);
            } else {
                this.crear();
            }
        });
    }

    async crear() {
        const data = {
            categoria: document.getElementById('gasto-categoria').value,
            monto: parseFloat(document.getElementById('gasto-monto').value),
            descripcion: document.getElementById('gasto-descripcion').value,
            fecha: document.getElementById('gasto-fecha').value,
            tipo: document.getElementById('gasto-tipo').value
        };

        try {
            await api.crearGasto(data);
            this.cerrarModal();
            this.cargarLista();
            if (window.dashboard) window.dashboard.load();
        } catch (error) {
            alert('Error al crear gasto: ' + error.message);
        }
    }

    async editar(id) {
        try {
            const response = await api.obtenerGasto(id);
            this.mostrarFormulario(response.gasto);
        } catch (error) {
            alert('Error al obtener gasto: ' + error.message);
        }
    }

    async actualizar(id) {
        const data = {
            categoria: document.getElementById('gasto-categoria').value,
            monto: parseFloat(document.getElementById('gasto-monto').value),
            descripcion: document.getElementById('gasto-descripcion').value,
            fecha: document.getElementById('gasto-fecha').value,
            tipo: document.getElementById('gasto-tipo').value
        };

        try {
            await api.actualizarGasto(id, data);
            this.cerrarModal();
            this.cargarLista();
            if (window.dashboard) window.dashboard.load();
        } catch (error) {
            alert('Error al actualizar gasto: ' + error.message);
        }
    }

    async eliminar(id) {
        if (!confirm('Estas seguro de eliminar este gasto?')) return;

        try {
            await api.eliminarGasto(id);
            this.cargarLista();
            if (window.dashboard) window.dashboard.load();
        } catch (error) {
            alert('Error al eliminar gasto: ' + error.message);
        }
    }

    cerrarModal() {
        document.getElementById('modal').classList.remove('active');
    }
}

window.gastos = new Gastos();
