// Gestion de estado global de la aplicacion
class AppState {
    constructor() {
        this.user = null;
        this.loading = false;
        this.notifications = [];
        this.listeners = {};
    }

    // Obtener usuario actual
    getUser() {
        return this.user;
    }

    // Establecer usuario
    setUser(user) {
        this.user = user;
        this.emit('userChanged', user);
    }

    // Limpiar usuario
    clearUser() {
        this.user = null;
        this.emit('userChanged', null);
    }

    // Establecer estado de carga
    setLoading(loading) {
        this.loading = loading;
        this.emit('loadingChanged', loading);
    }

    // Obtener estado de carga
    isLoading() {
        return this.loading;
    }

    // Sistema de notificaciones
    showNotification(message, type = 'info', duration = 3000) {
        const id = Date.now();
        const notification = { id, message, type, duration };
        
        this.notifications.push(notification);
        this.emit('notificationAdded', notification);
        
        // Auto-remover despues de duration
        if (duration > 0) {
            setTimeout(() => {
                this.removeNotification(id);
            }, duration);
        }
        
        return id;
    }

    // Remover notificacion
    removeNotification(id) {
        const index = this.notifications.findIndex(n => n.id === id);
        if (index > -1) {
            const notification = this.notifications[index];
            this.notifications.splice(index, 1);
            this.emit('notificationRemoved', notification);
        }
    }

    // Atajos para tipos de notificaciones
    showSuccess(message, duration = 3000) {
        return this.showNotification(message, 'success', duration);
    }

    showError(message, duration = 5000) {
        return this.showNotification(message, 'error', duration);
    }

    showWarning(message, duration = 4000) {
        return this.showNotification(message, 'warning', duration);
    }

    showInfo(message, duration = 3000) {
        return this.showNotification(message, 'info', duration);
    }

    // Sistema de eventos
    on(event, callback) {
        if (!this.listeners[event]) {
            this.listeners[event] = [];
        }
        this.listeners[event].push(callback);
    }

    off(event, callback) {
        if (!this.listeners[event]) return;
        
        this.listeners[event] = this.listeners[event].filter(cb => cb !== callback);
    }

    emit(event, data) {
        if (!this.listeners[event]) return;
        
        this.listeners[event].forEach(callback => {
            try {
                callback(data);
            } catch (error) {
                console.error(`Error en listener de ${event}:`, error);
            }
        });
    }

    // Persistencia de sesion
    saveSession(token, rememberMe = false) {
        const storage = rememberMe ? localStorage : sessionStorage;
        storage.setItem('token', token);
        
        if (rememberMe) {
            localStorage.setItem('rememberMe', 'true');
        }
    }

    loadSession() {
        const rememberMe = localStorage.getItem('rememberMe') === 'true';
        const storage = rememberMe ? localStorage : sessionStorage;
        return storage.getItem('token');
    }

    clearSession() {
        localStorage.removeItem('token');
        localStorage.removeItem('rememberMe');
        sessionStorage.removeItem('token');
    }
}

const appState = new AppState();

// Sistema de notificaciones toast
class NotificationManager {
    constructor() {
        this.container = null;
        this.init();
    }

    init() {
        // Crear contenedor de notificaciones
        this.container = document.createElement('div');
        this.container.id = 'notification-container';
        this.container.className = 'notification-container';
        document.body.appendChild(this.container);

        // Escuchar eventos del estado
        appState.on('notificationAdded', (notification) => {
            this.renderNotification(notification);
        });

        appState.on('notificationRemoved', (notification) => {
            this.removeNotificationElement(notification.id);
        });
    }

    renderNotification(notification) {
        const element = document.createElement('div');
        element.id = `notification-${notification.id}`;
        element.className = `notification notification-${notification.type}`;
        
        const iconMap = {
            success: '✓',
            error: '✕',
            warning: '⚠',
            info: 'ℹ'
        };
        
        element.innerHTML = `
            <span class="notification-icon">${iconMap[notification.type] || 'ℹ'}</span>
            <span class="notification-message">${notification.message}</span>
            <button class="notification-close" onclick="appState.removeNotification(${notification.id})">×</button>
        `;

        this.container.appendChild(element);

        // Animar entrada
        setTimeout(() => {
            element.classList.add('show');
        }, 10);
    }

    removeNotificationElement(id) {
        const element = document.getElementById(`notification-${id}`);
        if (element) {
            element.classList.remove('show');
            setTimeout(() => {
                element.remove();
            }, 300);
        }
    }
}

// Inicializar sistema de notificaciones
document.addEventListener('DOMContentLoaded', () => {
    window.notificationManager = new NotificationManager();
});
