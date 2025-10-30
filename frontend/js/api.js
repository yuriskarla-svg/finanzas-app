// Cliente API para comunicacion con el backend
class API {
    constructor() {
        this.baseURL = '/api';
        this.token = localStorage.getItem('token');
    }

    setToken(token) {
        this.token = token;
        localStorage.setItem('token', token);
    }

    clearToken() {
        this.token = null;
        localStorage.removeItem('token');
    }

    async request(endpoint, options = {}) {
        const url = `${this.baseURL}${endpoint}`;
        const headers = {
            'Content-Type': 'application/json',
            ...options.headers
        };

        if (this.token) {
            headers['Authorization'] = `Bearer ${this.token}`;
        }

        try {
            const response = await fetch(url, {
                ...options,
                headers
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Error en la solicitud');
            }

            return data;
        } catch (error) {
            console.error('API Error:', error);
            throw error;
        }
    }

    // Auth
    async register(nombre, email, password) {
        return this.request('/auth/register', {
            method: 'POST',
            body: JSON.stringify({ nombre, email, password })
        });
    }

    async login(email, password) {
        return this.request('/auth/login', {
            method: 'POST',
            body: JSON.stringify({ email, password })
        });
    }

    async getProfile() {
        return this.request('/auth/profile');
    }

    async updateProfile(nombre, email) {
        return this.request('/auth/profile', {
            method: 'PUT',
            body: JSON.stringify({ nombre, email })
        });
    }

    async changePassword(currentPassword, newPassword) {
        return this.request('/auth/change-password', {
            method: 'POST',
            body: JSON.stringify({ currentPassword, newPassword })
        });
    }

    async deleteAccount(password) {
        return this.request('/auth/delete-account', {
            method: 'DELETE',
            body: JSON.stringify({ password })
        });
    }

    // Gastos
    async crearGasto(gasto) {
        return this.request('/gastos', {
            method: 'POST',
            body: JSON.stringify(gasto)
        });
    }

    async listarGastos(params = {}) {
        const query = new URLSearchParams(params).toString();
        return this.request(`/gastos?${query}`);
    }

    async obtenerGasto(id) {
        return this.request(`/gastos/${id}`);
    }

    async actualizarGasto(id, gasto) {
        return this.request(`/gastos/${id}`, {
            method: 'PUT',
            body: JSON.stringify(gasto)
        });
    }

    async eliminarGasto(id) {
        return this.request(`/gastos/${id}`, {
            method: 'DELETE'
        });
    }

    async obtenerResumenMensual(mes, anio) {
        const query = new URLSearchParams({ mes, anio }).toString();
        return this.request(`/gastos/resumen?${query}`);
    }

    // Tarjetas
    async crearTarjeta(tarjeta) {
        return this.request('/tarjetas', {
            method: 'POST',
            body: JSON.stringify(tarjeta)
        });
    }

    async listarTarjetas() {
        return this.request('/tarjetas');
    }

    async obtenerTarjeta(id) {
        return this.request(`/tarjetas/${id}`);
    }

    async actualizarTarjeta(id, tarjeta) {
        return this.request(`/tarjetas/${id}`, {
            method: 'PUT',
            body: JSON.stringify(tarjeta)
        });
    }

    async eliminarTarjeta(id) {
        return this.request(`/tarjetas/${id}`, {
            method: 'DELETE'
        });
    }

    async registrarPago(pago) {
        return this.request('/tarjetas/pago', {
            method: 'POST',
            body: JSON.stringify(pago)
        });
    }

    async registrarCargo(cargo) {
        return this.request('/tarjetas/cargo', {
            method: 'POST',
            body: JSON.stringify(cargo)
        });
    }

    // Ahorro
    async crearMeta(meta) {
        return this.request('/ahorro/metas', {
            method: 'POST',
            body: JSON.stringify(meta)
        });
    }

    async listarMetas(tipo_plazo = '') {
        const query = tipo_plazo ? `?tipo_plazo=${tipo_plazo}` : '';
        return this.request(`/ahorro/metas${query}`);
    }

    async actualizarMeta(id, meta) {
        return this.request(`/ahorro/metas/${id}`, {
            method: 'PUT',
            body: JSON.stringify(meta)
        });
    }

    async eliminarMeta(id) {
        return this.request(`/ahorro/metas/${id}`, {
            method: 'DELETE'
        });
    }

    async crearPlan(plan) {
        return this.request('/ahorro/planes', {
            method: 'POST',
            body: JSON.stringify(plan)
        });
    }

    async listarPlanes() {
        return this.request('/ahorro/planes');
    }

    async actualizarPlan(id, plan) {
        return this.request(`/ahorro/planes/${id}`, {
            method: 'PUT',
            body: JSON.stringify(plan)
        });
    }

    async eliminarPlan(id, plan) {
        return this.request(`/ahorro/planes/${id}`, {
            method: 'DELETE'
        });
    }

    // IA Predictiva
    async predecirGastos(categoria = '', meses = 3) {
        const query = new URLSearchParams({ categoria, meses_prediccion: meses }).toString();
        return this.request(`/ia/predecir-gastos?${query}`);
    }

    async detectarAnomalias(mes, anio) {
        const query = new URLSearchParams({ mes, anio }).toString();
        return this.request(`/ia/detectar-anomalias?${query}`);
    }

    async sugerirAhorro() {
        return this.request('/ia/sugerir-ahorro');
    }

    async predecirTarjetas() {
        return this.request('/ia/predecir-tarjetas');
    }

    async analizarTendencias(meses = 6) {
        const query = new URLSearchParams({ meses }).toString();
        return this.request(`/ia/analizar-tendencias?${query}`);
    }

    async obtenerHistorialPredicciones() {
        return this.request('/ia/historial');
    }

    // Credito
    async registrarScore(score, fecha, nota = '') {
        return this.request('/credito/score', {
            method: 'POST',
            body: JSON.stringify({ score, fecha, nota })
        });
    }

    async obtenerScoreActual() {
        return this.request('/credito/score');
    }

    async obtenerHistorialScore(limite = 50) {
        const query = new URLSearchParams({ limite }).toString();
        return this.request(`/credito/score/historial?${query}`);
    }

    async obtenerFactoresCredito() {
        return this.request('/credito/factores');
    }

    async programarPago(tarjeta_id, fecha_pago, monto, nota = '') {
        return this.request('/credito/pagos', {
            method: 'POST',
            body: JSON.stringify({ tarjeta_id, fecha_pago, monto, nota })
        });
    }

    async obtenerPagosProgramados() {
        return this.request('/credito/pagos');
    }

    async marcarPagoProgramado(id, fecha_pago_real) {
        return this.request('/credito/pagos/marcar', {
            method: 'PUT',
            body: JSON.stringify({ id, fecha_pago_real })
        });
    }

    async crearMetaCredito(score_objetivo, fecha_objetivo) {
        return this.request('/credito/metas', {
            method: 'POST',
            body: JSON.stringify({ score_objetivo, fecha_objetivo })
        });
    }

    async obtenerMetasCredito() {
        return this.request('/credito/metas');
    }

    async obtenerRecomendacionesCredito() {
        return this.request('/credito/recomendaciones');
    }

    async calcularImpactoPago(tarjeta_id, monto_pago) {
        return this.request('/credito/calcular-impacto', {
            method: 'POST',
            body: JSON.stringify({ tarjeta_id, monto_pago })
        });
    }

    async obtenerAlertasCredito() {
        return this.request('/credito/alertas');
    }

    async marcarAlertaLeida(id) {
        return this.request(`/credito/alertas/${id}/leer`, {
            method: 'PUT'
        });
    }

    async registrarConsulta(fecha_consulta, tipo_consulta, entidad, impacto) {
        return this.request('/credito/consultas', {
            method: 'POST',
            body: JSON.stringify({ fecha_consulta, tipo_consulta, entidad, impacto })
        });
    }

    async obtenerConsultas() {
        return this.request('/credito/consultas');
    }
}

const api = new API();
