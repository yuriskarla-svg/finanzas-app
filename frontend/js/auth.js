// Manejo de autenticacion con validaciones avanzadas
class Auth {
    constructor() {
        this.currentUser = null;
        this.rememberMe = false;
        this.init();
    }

    init() {
        // Manejar tabs de auth
        const tabButtons = document.querySelectorAll('.auth-tabs .tab-btn');
        tabButtons.forEach(btn => {
            btn.addEventListener('click', () => {
                const tab = btn.dataset.tab;
                this.switchTab(tab);
            });
        });

        // Manejar formularios
        document.getElementById('login-form').addEventListener('submit', (e) => this.handleLogin(e));
        document.getElementById('register-form').addEventListener('submit', (e) => this.handleRegister(e));

        // Validacion en tiempo real para login
        this.setupLoginValidation();

        // Validacion en tiempo real para registro
        this.setupRegisterValidation();

        // Verificar si ya esta autenticado
        this.checkAuth();
    }

    switchTab(tab) {
        document.querySelectorAll('.auth-tabs .tab-btn').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.tab === tab);
        });

        document.querySelectorAll('.auth-form').forEach(form => {
            form.classList.toggle('active', form.id === `${tab}-form`);
        });

        this.clearAllErrors();
    }

    setupLoginValidation() {
        const emailInput = document.getElementById('login-email');
        const passwordInput = document.getElementById('login-password');

        // Validar email al perder foco
        emailInput.addEventListener('blur', () => {
            const result = validation.validateEmail(emailInput.value);
            if (!result.valid) {
                validation.showFieldError(emailInput, result.message);
            } else {
                validation.clearFieldError(emailInput);
                validation.showFieldSuccess(emailInput);
            }
        });

        // Limpiar error al escribir
        emailInput.addEventListener('input', () => {
            validation.clearFieldError(emailInput);
            validation.clearFieldSuccess(emailInput);
        });

        // Validar contraseña al perder foco
        passwordInput.addEventListener('blur', () => {
            const result = validation.validatePassword(passwordInput.value);
            if (!result.valid) {
                validation.showFieldError(passwordInput, result.message);
            } else {
                validation.clearFieldError(passwordInput);
                validation.showFieldSuccess(passwordInput);
            }
        });

        // Limpiar error al escribir
        passwordInput.addEventListener('input', () => {
            validation.clearFieldError(passwordInput);
            validation.clearFieldSuccess(passwordInput);
        });
    }

    setupRegisterValidation() {
        const nameInput = document.getElementById('register-name');
        const emailInput = document.getElementById('register-email');
        const passwordInput = document.getElementById('register-password');
        const confirmPasswordInput = document.getElementById('register-password-confirm');
        const strengthIndicator = document.getElementById('password-strength');

        // Validar nombre
        nameInput.addEventListener('blur', () => {
            const result = validation.validateRequired(nameInput.value, 'El nombre');
            if (!result.valid) {
                validation.showFieldError(nameInput, result.message);
            } else {
                validation.clearFieldError(nameInput);
                validation.showFieldSuccess(nameInput);
            }
        });

        nameInput.addEventListener('input', () => {
            validation.clearFieldError(nameInput);
            validation.clearFieldSuccess(nameInput);
        });

        // Validar email
        emailInput.addEventListener('blur', () => {
            const result = validation.validateEmail(emailInput.value);
            if (!result.valid) {
                validation.showFieldError(emailInput, result.message);
            } else {
                validation.clearFieldError(emailInput);
                validation.showFieldSuccess(emailInput);
            }
        });

        emailInput.addEventListener('input', () => {
            validation.clearFieldError(emailInput);
            validation.clearFieldSuccess(emailInput);
        });

        // Validar contraseña con indicador de fortaleza
        passwordInput.addEventListener('input', () => {
            validation.clearFieldError(passwordInput);
            
            const strength = validation.getPasswordStrength(passwordInput.value);
            if (strengthIndicator) {
                strengthIndicator.style.display = passwordInput.value ? 'block' : 'none';
                strengthIndicator.innerHTML = `
                    <div class="strength-bar">
                        <div class="strength-bar-fill" style="width: ${strength.level * 33.33}%; background-color: ${strength.color};"></div>
                    </div>
                    <span class="strength-text" style="color: ${strength.color};">Fortaleza: ${strength.text}</span>
                `;
            }

            // Revalidar confirmación si ya tiene valor
            if (confirmPasswordInput.value) {
                this.validatePasswordConfirmation();
            }
        });

        passwordInput.addEventListener('blur', () => {
            const result = validation.validatePassword(passwordInput.value);
            if (!result.valid) {
                validation.showFieldError(passwordInput, result.message);
            }
        });

        // Validar confirmación de contraseña
        confirmPasswordInput.addEventListener('input', () => {
            validation.clearFieldError(confirmPasswordInput);
            this.validatePasswordConfirmation();
        });

        confirmPasswordInput.addEventListener('blur', () => {
            this.validatePasswordConfirmation();
        });
    }

    validatePasswordConfirmation() {
        const passwordInput = document.getElementById('register-password');
        const confirmPasswordInput = document.getElementById('register-password-confirm');

        if (!confirmPasswordInput.value) {
            return;
        }

        const result = validation.validatePasswordMatch(
            passwordInput.value,
            confirmPasswordInput.value
        );

        if (!result.valid) {
            validation.showFieldError(confirmPasswordInput, result.message);
        } else {
            validation.clearFieldError(confirmPasswordInput);
            validation.showFieldSuccess(confirmPasswordInput);
        }
    }

    async handleLogin(e) {
        e.preventDefault();
        
        const submitBtn = e.target.querySelector('button[type="submit"]');
        const originalText = submitBtn.textContent;
        
        const email = document.getElementById('login-email').value.trim();
        const password = document.getElementById('login-password').value;
        const rememberCheckbox = document.getElementById('login-remember');
        this.rememberMe = rememberCheckbox ? rememberCheckbox.checked : false;

        // Validar campos
        const emailResult = validation.validateEmail(email);
        const passwordResult = validation.validatePassword(password);

        let hasErrors = false;

        if (!emailResult.valid) {
            validation.showFieldError(document.getElementById('login-email'), emailResult.message);
            hasErrors = true;
        }

        if (!passwordResult.valid) {
            validation.showFieldError(document.getElementById('login-password'), passwordResult.message);
            hasErrors = true;
        }

        if (hasErrors) {
            return;
        }

        // Mostrar loading
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<span class="spinner"></span> Iniciando sesion...';
        appState.setLoading(true);

        try {
            const response = await api.login(email, password);
            
            // Guardar token y usuario
            api.setToken(response.token);
            appState.saveSession(response.token, this.rememberMe);
            this.currentUser = response.user;
            appState.setUser(response.user);
            
            appState.showSuccess(`Bienvenido, ${response.user.nombre}!`);
            
            // Pequeño delay para que se vea el mensaje
            setTimeout(() => {
                this.showDashboard();
            }, 500);
            
        } catch (error) {
            appState.showError(error.message || 'Error al iniciar sesion');
            submitBtn.disabled = false;
            submitBtn.textContent = originalText;
        } finally {
            appState.setLoading(false);
        }
    }

    async handleRegister(e) {
        e.preventDefault();
        
        const submitBtn = e.target.querySelector('button[type="submit"]');
        const originalText = submitBtn.textContent;
        
        const nombre = document.getElementById('register-name').value.trim();
        const email = document.getElementById('register-email').value.trim();
        const password = document.getElementById('register-password').value;
        const confirmPassword = document.getElementById('register-password-confirm').value;

        // Validar todos los campos
        const nameResult = validation.validateRequired(nombre, 'El nombre');
        const emailResult = validation.validateEmail(email);
        const passwordResult = validation.validatePassword(password);
        const confirmResult = validation.validatePasswordMatch(password, confirmPassword);

        let hasErrors = false;

        if (!nameResult.valid) {
            validation.showFieldError(document.getElementById('register-name'), nameResult.message);
            hasErrors = true;
        }

        if (!emailResult.valid) {
            validation.showFieldError(document.getElementById('register-email'), emailResult.message);
            hasErrors = true;
        }

        if (!passwordResult.valid) {
            validation.showFieldError(document.getElementById('register-password'), passwordResult.message);
            hasErrors = true;
        }

        if (!confirmResult.valid) {
            validation.showFieldError(document.getElementById('register-password-confirm'), confirmResult.message);
            hasErrors = true;
        }

        if (hasErrors) {
            appState.showWarning('Por favor, corrige los errores en el formulario');
            return;
        }

        // Mostrar loading
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<span class="spinner"></span> Registrando...';
        appState.setLoading(true);

        try {
            const response = await api.register(nombre, email, password);
            
            // Guardar token y usuario
            api.setToken(response.token);
            appState.saveSession(response.token, false);
            this.currentUser = response.user;
            appState.setUser(response.user);
            
            appState.showSuccess('Registro exitoso! Bienvenido a Finanzas App');
            
            // Pequeño delay para que se vea el mensaje
            setTimeout(() => {
                this.showDashboard();
            }, 500);
            
        } catch (error) {
            appState.showError(error.message || 'Error al registrar usuario');
            submitBtn.disabled = false;
            submitBtn.textContent = originalText;
        } finally {
            appState.setLoading(false);
        }
    }

    async checkAuth() {
        const token = appState.loadSession();
        
        if (token) {
            api.setToken(token);
            appState.setLoading(true);
            
            try {
                const response = await api.getProfile();
                this.currentUser = response.user;
                appState.setUser(response.user);
                this.showDashboard();
            } catch (error) {
                console.log('Sesion expirada o invalida');
                this.logout();
            } finally {
                appState.setLoading(false);
            }
        }
    }

    showDashboard() {
        document.getElementById('auth-view').classList.remove('active');
        document.getElementById('dashboard-view').classList.add('active');
        
        // Actualizar nombre de usuario en navbar
        const userNameElement = document.getElementById('user-name');
        if (userNameElement && this.currentUser) {
            userNameElement.textContent = this.currentUser.nombre;
        }
        
        // Cargar dashboard
        if (window.dashboard) {
            window.dashboard.load();
        }
    }

    logout() {
        api.clearToken();
        appState.clearSession();
        this.currentUser = null;
        appState.clearUser();
        
        document.getElementById('dashboard-view').classList.remove('active');
        document.getElementById('auth-view').classList.add('active');
        
        this.clearForms();
        appState.showInfo('Sesion cerrada correctamente');
    }

    clearAllErrors() {
        document.querySelectorAll('.form-group').forEach(group => {
            group.classList.remove('has-error', 'has-success');
        });
        
        document.querySelectorAll('input').forEach(input => {
            validation.clearFieldError(input);
            validation.clearFieldSuccess(input);
        });
    }

    clearForms() {
        document.getElementById('login-form').reset();
        document.getElementById('register-form').reset();
        this.clearAllErrors();
        
        // Limpiar indicador de fortaleza
        const strengthIndicator = document.getElementById('password-strength');
        if (strengthIndicator) {
            strengthIndicator.style.display = 'none';
        }
    }
}

// Instanciar cuando el DOM este listo
let auth = null;
document.addEventListener('DOMContentLoaded', () => {
    auth = new Auth();
});
