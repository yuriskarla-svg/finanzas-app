# GUIA RAPIDA DE INICIO

## Aplicacion Financiera v3.1

---

## INICIO RAPIDO

### 1. Instalacion (Primera Vez)

```bash
cd /workspace/finanzas-app

# Instalar dependencias
npm install

# Inicializar base de datos
node backend/database/init.js
```

### 2. Iniciar la Aplicacion

```bash
# Desde el directorio del proyecto
npm start

# O alternativamente
node backend/server.js
```

El servidor estara disponible en: **http://localhost:3000**

---

## USANDO LA APLICACION

### Registro de Usuario

1. Abrir http://localhost:3000 en tu navegador
2. Hacer clic en "Registrarse"
3. Llenar el formulario:
   - **Nombre**: Tu nombre completo
   - **Email**: email@ejemplo.com
   - **Contraseña**: Minimo 6 caracteres
   - **Confirmar Contraseña**: Debe coincidir
4. Ver el indicador de fortaleza de contraseña
5. Hacer clic en "Registrarse"
6. Seras redirigido al dashboard automaticamente

### Iniciar Sesion

1. Ingresar email y contraseña
2. Marcar "Recordarme" si quieres que la sesion persista
3. Hacer clic en "Iniciar Sesion"
4. Veras una notificacion de bienvenida

---

## CARACTERISTICAS PRINCIPALES

### Sistema de Autenticacion v3.1
- Registro y login con validaciones en tiempo real
- Indicador de fortaleza de contraseña (Debil/Media/Fuerte)
- Opcion "Recordarme" con persistencia de sesion
- Sistema de notificaciones toast (success, error, warning, info)
- Cambio de contraseña seguro
- Eliminacion de cuenta con confirmacion doble

### Gestion Financiera
- **Gastos**: Registro de gastos fijos y variables con categorias
- **Tarjetas**: Control de tarjetas de credito, saldos y pagos
- **Ahorro**: Metas a corto, mediano y largo plazo
- **Credito**: Mejora de score crediticio con recomendaciones IA

### IA Predictiva
- Prediccion de gastos futuros
- Deteccion de anomalias
- Sugerencias de ahorro personalizadas
- Analisis de tendencias

---

## SOLUCIONAR PROBLEMAS

### Error: "Cannot find module"
```bash
cd /workspace/finanzas-app
npm install
```

### Error: "no such table: usuarios"
```bash
node backend/database/init.js
```

### Puerto 3000 ya en uso
```bash
# Detener el proceso anterior
pkill -f "node.*server.js"

# Reiniciar servidor
npm start
```

### "La API no esta definida"
Este error fue corregido en v3.1. Asegurate de tener la ultima version:
```bash
cd /workspace/finanzas-app
git pull  # Si estas usando git
# O descargar la version mas reciente
```

---

## ESTRUCTURA DEL PROYECTO

```
finanzas-app/
├── frontend/           # Interfaz de usuario
│   ├── index.html     # Pagina principal
│   ├── css/           # Estilos
│   └── js/            # JavaScript
│       ├── api.js     # Cliente API
│       ├── auth.js    # Autenticacion
│       ├── validation.js  # Validaciones
│       └── state.js   # Estado global
├── backend/           # Servidor
│   ├── server.js      # Servidor Express
│   ├── controllers/   # Logica de negocio
│   ├── routes/        # Rutas API
│   ├── models/        # Modelos de datos
│   ├── middleware/    # Middleware
│   ├── config/        # Configuracion
│   └── database/      # Base de datos SQLite
└── docs/              # Documentacion

```

---

## COMANDOS UTILES

```bash
# Iniciar servidor
npm start

# Modo desarrollo (con auto-reload)
npm run dev

# Inicializar/Reiniciar base de datos
npm run init-db

# Verificar estado del servidor
curl http://localhost:3000/api/health
```

---

## API ENDPOINTS

### Autenticacion
- POST `/api/auth/register` - Registrar usuario
- POST `/api/auth/login` - Iniciar sesion
- GET `/api/auth/profile` - Obtener perfil
- PUT `/api/auth/profile` - Actualizar perfil
- POST `/api/auth/change-password` - Cambiar contraseña
- DELETE `/api/auth/delete-account` - Eliminar cuenta

### Gastos
- GET `/api/gastos` - Listar gastos
- POST `/api/gastos` - Crear gasto
- PUT `/api/gastos/:id` - Actualizar gasto
- DELETE `/api/gastos/:id` - Eliminar gasto

### Tarjetas
- GET `/api/tarjetas` - Listar tarjetas
- POST `/api/tarjetas` - Crear tarjeta
- POST `/api/tarjetas/pago` - Registrar pago
- POST `/api/tarjetas/cargo` - Registrar cargo

### Ahorro
- GET `/api/ahorro/metas` - Listar metas
- POST `/api/ahorro/metas` - Crear meta
- GET `/api/ahorro/planes` - Listar planes
- POST `/api/ahorro/planes` - Crear plan

### Credito
- GET `/api/credito/score` - Obtener score
- POST `/api/credito/score` - Registrar score
- GET `/api/credito/recomendaciones` - Recomendaciones IA
- POST `/api/credito/calcular-impacto` - Calcular impacto

### IA Predictiva
- GET `/api/ia/predecir-gastos` - Predecir gastos
- GET `/api/ia/detectar-anomalias` - Detectar anomalias
- GET `/api/ia/sugerir-ahorro` - Sugerir ahorro
- GET `/api/ia/analizar-tendencias` - Analizar tendencias

---

## SOPORTE

Para mas informacion, consulta:
- `README.md` - Documentacion completa
- `docs/AUTENTICACION_V3.md` - Sistema de autenticacion
- `docs/CORRECCION_ERRORES_v3.1.md` - Errores corregidos
- `CHANGELOG.md` - Historial de versiones

---

**Desarrollado por:** MiniMax Agent
**Version:** 3.1.0
**Fecha:** 2025-10-28
