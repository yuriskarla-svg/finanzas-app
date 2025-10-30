// Sistema de validacion de formularios
class Validation {
    constructor() {
        this.emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        this.passwordMinLength = 6;
    }

    // Validar email
    validateEmail(email) {
        if (!email || email.trim() === '') {
            return { valid: false, message: 'El email es requerido' };
        }
        
        if (!this.emailRegex.test(email)) {
            return { valid: false, message: 'El formato del email no es valido' };
        }
        
        return { valid: true, message: '' };
    }

    // Validar contraseña
    validatePassword(password) {
        if (!password || password.trim() === '') {
            return { valid: false, message: 'La contraseña es requerida' };
        }
        
        if (password.length < this.passwordMinLength) {
            return { valid: false, message: `La contraseña debe tener al menos ${this.passwordMinLength} caracteres` };
        }
        
        return { valid: true, message: '' };
    }

    // Calcular fortaleza de contraseña
    getPasswordStrength(password) {
        if (!password) return { level: 0, text: 'Muy debil', color: '#dc3545' };
        
        let strength = 0;
        
        // Longitud
        if (password.length >= 8) strength += 1;
        if (password.length >= 12) strength += 1;
        
        // Mayusculas
        if (/[A-Z]/.test(password)) strength += 1;
        
        // Minusculas
        if (/[a-z]/.test(password)) strength += 1;
        
        // Numeros
        if (/[0-9]/.test(password)) strength += 1;
        
        // Caracteres especiales
        if (/[^A-Za-z0-9]/.test(password)) strength += 1;
        
        if (strength <= 2) {
            return { level: 1, text: 'Debil', color: '#dc3545' };
        } else if (strength <= 4) {
            return { level: 2, text: 'Media', color: '#ffc107' };
        } else {
            return { level: 3, text: 'Fuerte', color: '#28a745' };
        }
    }

    // Validar coincidencia de contraseñas
    validatePasswordMatch(password, confirmPassword) {
        if (!confirmPassword || confirmPassword.trim() === '') {
            return { valid: false, message: 'Debe confirmar la contraseña' };
        }
        
        if (password !== confirmPassword) {
            return { valid: false, message: 'Las contraseñas no coinciden' };
        }
        
        return { valid: true, message: '' };
    }

    // Validar campo requerido
    validateRequired(value, fieldName) {
        if (!value || value.trim() === '') {
            return { valid: false, message: `${fieldName} es requerido` };
        }
        
        return { valid: true, message: '' };
    }

    // Mostrar error en campo
    showFieldError(inputElement, message) {
        const formGroup = inputElement.closest('.form-group');
        if (!formGroup) return;
        
        // Remover error anterior
        this.clearFieldError(inputElement);
        
        // Agregar clase de error
        formGroup.classList.add('has-error');
        inputElement.classList.add('error');
        
        // Crear mensaje de error
        const errorElement = document.createElement('div');
        errorElement.className = 'field-error';
        errorElement.textContent = message;
        
        formGroup.appendChild(errorElement);
    }

    // Limpiar error de campo
    clearFieldError(inputElement) {
        const formGroup = inputElement.closest('.form-group');
        if (!formGroup) return;
        
        formGroup.classList.remove('has-error');
        inputElement.classList.remove('error');
        
        const errorElement = formGroup.querySelector('.field-error');
        if (errorElement) {
            errorElement.remove();
        }
    }

    // Mostrar indicador de campo valido
    showFieldSuccess(inputElement) {
        const formGroup = inputElement.closest('.form-group');
        if (!formGroup) return;
        
        this.clearFieldError(inputElement);
        formGroup.classList.add('has-success');
        inputElement.classList.add('success');
    }

    // Limpiar indicador de exito
    clearFieldSuccess(inputElement) {
        const formGroup = inputElement.closest('.form-group');
        if (!formGroup) return;
        
        formGroup.classList.remove('has-success');
        inputElement.classList.remove('success');
    }

    // Validar formulario completo
    validateForm(formData, rules) {
        const errors = {};
        let isValid = true;
        
        for (const [field, validators] of Object.entries(rules)) {
            const value = formData[field];
            
            for (const validator of validators) {
                const result = validator(value);
                
                if (!result.valid) {
                    errors[field] = result.message;
                    isValid = false;
                    break;
                }
            }
        }
        
        return { isValid, errors };
    }
}

const validation = new Validation();
