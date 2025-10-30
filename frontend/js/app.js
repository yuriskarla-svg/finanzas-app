// Inicializacion de la aplicacion
class App {
    constructor() {
        this.currentPage = 'dashboard';
        this.init();
    }

    init() {
        // Manejo de navegacion
        const navItems = document.querySelectorAll('.nav-item');
        navItems.forEach(item => {
            item.addEventListener('click', () => {
                const page = item.dataset.page;
                this.navigate(page);
            });
        });

        // Logout
        document.getElementById('logout-btn').addEventListener('click', () => {
            if (confirm('Estas seguro de cerrar sesion?')) {
                auth.logout();
            }
        });

        // Cerrar modal
        document.querySelector('.modal-close').addEventListener('click', () => {
            document.getElementById('modal').classList.remove('active');
        });

        // Cerrar modal al hacer clic fuera
        document.getElementById('modal').addEventListener('click', (e) => {
            if (e.target.id === 'modal') {
                document.getElementById('modal').classList.remove('active');
            }
        });

        // Manejo de perfil
        document.getElementById('profile-form').addEventListener('submit', (e) => this.updateProfile(e));
        document.getElementById('change-password-form').addEventListener('submit', (e) => this.changePassword(e));
        document.getElementById('delete-account-btn').addEventListener('click', () => this.deleteAccount());

        // Validacion en tiempo real para cambio de contraseña
        this.setupPasswordChangeValidation();
    }

    setupPasswordChangeValidation() {
        const newPasswordInput = document.getElementById('new-password');
        const confirmPasswordInput = document.getElementById('confirm-new-password');
        const strengthIndicator = document.getElementById('new-password-strength');

        if (newPasswordInput) {
            newPasswordInput.addEventListener('input', () => {
                validation.clearFieldError(newPasswordInput);
                
                const strength = validation.getPasswordStrength(newPasswordInput.value);
                if (strengthIndicator) {
                    strengthIndicator.style.display = newPasswordInput.value ? 'block' : 'none';
                    strengthIndicator.innerHTML = `
                        <div class="strength-bar">
                            <div class="strength-bar-fill" style="width: ${strength.level * 33.33}%; background-color: ${strength.color};"></div>
                        </div>
                        <span class="strength-text" style="color: ${strength.color};">Fortaleza: ${strength.text}</span>
                    `;
                }

                // Revalidar confirmación si ya tiene valor
                if (confirmPasswordInput.value) {
                    const result = validation.validatePasswordMatch(newPasswordInput.value, confirmPasswordInput.value);
                    if (!result.valid) {
                        validation.showFieldError(confirmPasswordInput, result.message);
                    } else {
                        validation.clearFieldError(confirmPasswordInput);
                        validation.showFieldSuccess(confirmPasswordInput);
                    }
                }
            });
        }

        if (confirmPasswordInput) {
            confirmPasswordInput.addEventListener('input', () => {
                validation.clearFieldError(confirmPasswordInput);
                
                if (confirmPasswordInput.value && newPasswordInput.value) {
                    const result = validation.validatePasswordMatch(newPasswordInput.value, confirmPasswordInput.value);
                    if (!result.valid) {
                        validation.showFieldError(confirmPasswordInput, result.message);
                    } else {
                        validation.clearFieldError(confirmPasswordInput);
                        validation.showFieldSuccess(confirmPasswordInput);
                    }
                }
            });
        }
    }

    navigate(page) {
        // Actualizar navegacion
        document.querySelectorAll('.nav-item').forEach(item => {
            item.classList.toggle('active', item.dataset.page === page);
        });

        // Actualizar paginas
        document.querySelectorAll('.page').forEach(p => {
            p.classList.toggle('active', p.id === `page-${page}`);
        });

        this.currentPage = page;

        // Cargar datos segun la pagina
        this.loadPageData(page);
    }

    async loadPageData(page) {
        try {
            switch(page) {
                case 'dashboard':
                    await window.dashboard.load();
                    break;
                case 'gastos':
                    await window.gastos.cargarLista();
                    break;
                case 'tarjetas':
                    await window.tarjetas.cargarLista();
                    break;
                case 'ahorro':
                    await window.ahorro.cargarMetas();
                    break;
                case 'credito':
                    await window.credito.cargarDashboard();
                    break;
                case 'perfil':
                    await this.loadProfile();
                    break;
            }
        } catch (error) {
            console.error('Error al cargar datos de la pagina:', error);
        }
    }

    async loadProfile() {
        try {
            const response = await api.getProfile();
            document.getElementById('profile-name').value = response.user.nombre;
            document.getElementById('profile-email').value = response.user.email;
        } catch (error) {
            console.error('Error al cargar perfil:', error);
        }
    }

    async updateProfile(e) {
        e.preventDefault();
        
        const nombre = document.getElementById('profile-name').value.trim();
        const email = document.getElementById('profile-email').value.trim();

        // Validar campos
        const nameResult = validation.validateRequired(nombre, 'El nombre');
        const emailResult = validation.validateEmail(email);

        if (!nameResult.valid || !emailResult.valid) {
            appState.showError('Por favor, corrige los errores en el formulario');
            return;
        }

        appState.setLoading(true);

        try {
            const response = await api.updateProfile(nombre, email);
            appState.setUser(response.user);
            appState.showSuccess('Perfil actualizado exitosamente');
        } catch (error) {
            appState.showError('Error al actualizar perfil: ' + error.message);
        } finally {
            appState.setLoading(false);
        }
    }

    async changePassword(e) {
        e.preventDefault();
        
        const currentPassword = document.getElementById('current-password').value;
        const newPassword = document.getElementById('new-password').value;
        const confirmPassword = document.getElementById('confirm-new-password').value;

        // Validar campos
        const currentResult = validation.validatePassword(currentPassword);
        const newResult = validation.validatePassword(newPassword);
        const matchResult = validation.validatePasswordMatch(newPassword, confirmPassword);

        let hasErrors = false;

        if (!currentResult.valid) {
            validation.showFieldError(document.getElementById('current-password'), currentResult.message);
            hasErrors = true;
        }

        if (!newResult.valid) {
            validation.showFieldError(document.getElementById('new-password'), newResult.message);
            hasErrors = true;
        }

        if (!matchResult.valid) {
            validation.showFieldError(document.getElementById('confirm-new-password'), matchResult.message);
            hasErrors = true;
        }

        if (hasErrors) {
            appState.showWarning('Por favor, corrige los errores en el formulario');
            return;
        }

        appState.setLoading(true);

        try {
            await api.changePassword(currentPassword, newPassword);
            appState.showSuccess('Contrasena cambiada exitosamente');
            
            // Limpiar formulario
            document.getElementById('change-password-form').reset();
            document.getElementById('new-password-strength').style.display = 'none';
            
            // Limpiar validaciones
            document.querySelectorAll('#change-password-form .form-group').forEach(group => {
                group.classList.remove('has-error', 'has-success');
            });
        } catch (error) {
            appState.showError(error.message || 'Error al cambiar contrasena');
        } finally {
            appState.setLoading(false);
        }
    }

    async deleteAccount() {
        const confirmText = 'Para eliminar tu cuenta, escribe "ELIMINAR" en mayusculas:';
        const userInput = prompt(confirmText);

        if (userInput !== 'ELIMINAR') {
            if (userInput !== null) {
                appState.showWarning('Eliminacion cancelada');
            }
            return;
        }

        const passwordConfirm = prompt('Por favor, ingresa tu contrasena para confirmar:');
        
        if (!passwordConfirm) {
            appState.showWarning('Eliminacion cancelada');
            return;
        }

        appState.setLoading(true);

        try {
            await api.deleteAccount(passwordConfirm);
            appState.showSuccess('Cuenta eliminada exitosamente');
            
            // Cerrar sesion despues de un delay
            setTimeout(() => {
                auth.logout();
            }, 2000);
        } catch (error) {
            appState.showError(error.message || 'Error al eliminar cuenta');
        } finally {
            appState.setLoading(false);
        }
    }
}

// Iniciar aplicacion cuando el DOM este listo
document.addEventListener('DOMContentLoaded', () => {
    window.app = new App();
});
