# Aplicacion Financiera con IA Predictiva

Aplicacion web completa para gestion financiera personal con inteligencia artificial predictiva. Desarrollada con JavaScript vanilla, Node.js, Express y SQLite para ejecucion completamente local.

## Version 3.0.0 - Autenticacion Mejorada

Nueva version con sistema de autenticacion avanzado que incluye:
- Validaciones en tiempo real
- Indicador de fortaleza de contraseña
- Sistema de notificaciones toast
- Opcion "Recordarme"
- Cambio de contraseña seguro
- Eliminacion de cuenta con confirmacion

## Caracteristicas Principales

### Sistema de Autenticacion (v3.0)
- **Registro y Login Mejorados**:
  - Validacion de email en tiempo real con regex
  - Validacion de contraseña minima (6 caracteres)
  - Indicador de fortaleza de contraseña (Debil/Media/Fuerte)
  - Confirmacion de contraseña con validacion de coincidencia
  - Opcion "Recordarme" con persistencia de sesion
  - Estados de loading con spinner animado
  - Sistema de notificaciones toast (success, error, warning, info)

- **Gestion de Perfil**:
  - Actualizacion de informacion personal
  - Cambio de contraseña con validaciones
  - Eliminacion de cuenta con confirmacion doble
  - Validaciones en tiempo real en todos los formularios

- **Seguridad**:
  - Tokens JWT con expiracion (7 dias)
  - Contraseñas hasheadas con bcrypt
  - Validacion de contraseña actual antes de cambios
  - Limpieza automatica de sesion

### Gestion Financiera
- **Gastos**: Registro y categorizacion de gastos fijos y variables
  - Categorias: Renta, educacion, servicios, comida, prestamos, entretenimiento, etc.
  - Historial completo de gastos
  - Filtros por tipo y categoria
  - Resumen mensual con graficos

- **Tarjetas de Credito**: Control completo de tus tarjetas
  - Registro de multiples tarjetas
  - Seguimiento de saldos y limites
  - Historial de pagos
  - Registro de cargos
  - Alertas de uso excesivo

- **Sistema de Ahorro**: Planificacion de objetivos financieros
  - Metas de ahorro personalizables
  - Planes a corto plazo (0-6 meses)
  - Planes a mediano plazo (6-24 meses)
  - Planes a largo plazo (24+ meses)
  - Seguimiento visual de progreso

- **Mejora de Credito Bancario**: Modulo completo para mejorar tu score crediticio
  - Seguimiento de score crediticio con historial
  - Analisis de 5 factores que afectan el credito
  - Pagos programados con alertas
  - Metas de score con seguimiento
  - Recomendaciones IA personalizadas
  - Calculadora de impacto de pagos
  - Monitor de consultas crediticias
  - Dashboard especializado

### Inteligencia Artificial Predictiva

- **Prediccion de Gastos**: Algoritmos de regresion lineal para predecir gastos futuros basados en patrones historicos
- **Deteccion de Anomalias**: Identificacion automatica de gastos inusuales usando analisis de desviacion estandar
- **Sugerencias de Ahorro**: Recomendaciones personalizadas basadas en la regla 50/30/20
- **Prediccion de Saldos de Tarjetas**: Proyeccion de saldos futuros considerando tasas de interes
- **Analisis de Tendencias**: Identificacion de patrones en comportamiento financiero
- **Recomendaciones de Credito**: Sistema IA para optimizar utilizacion y mejorar score
- **Calculos de Impacto**: Simulaciones de como pagos afectan tu credito

### Dashboard Interactivo
- Resumen financiero en tiempo real
- Graficos interactivos (Chart.js)
- Alertas y notificaciones financieras
- Metricas clave del mes actual

## Arquitectura Tecnica

### Backend
- **Node.js** + **Express**: Servidor API REST
- **SQLite**: Base de datos local (sin necesidad de instalacion adicional)
- **JWT**: Autenticacion segura con tokens
- **bcryptjs**: Encriptacion de contrasenas

### Frontend
- **HTML5 + CSS3**: Interfaz moderna y responsiva
- **JavaScript Vanilla**: Sin frameworks, codigo limpio y modificable
- **Chart.js**: Visualizacion de datos
- **Diseno responsivo**: Compatible con moviles y tablets

## Requisitos Previos

- **Node.js** version 14 o superior
- **npm** o **pnpm** (incluido con Node.js)
- Editor de codigo (recomendado: Visual Studio Code)

## Instalacion

### 1. Descargar o Clonar el Proyecto

Si tienes el proyecto en un archivo ZIP:
```bash
unzip finanzas-app.zip
cd finanzas-app
```

Si lo clonas desde un repositorio:
```bash
git clone <url-del-repositorio>
cd finanzas-app
```

### 2. Instalar Dependencias

```bash
npm install
```

o si prefieres pnpm:
```bash
pnpm install
```

### 3. Configurar Variables de Entorno

Copia el archivo de ejemplo y editalo:
```bash
cp .env.example .env
```

Abre `.env` y modifica los valores:
```env
PORT=3000
NODE_ENV=development
JWT_SECRET=cambia_esto_por_una_clave_segura_y_unica
JWT_EXPIRES_IN=7d
DB_PATH=./backend/database/finanzas.db
CORS_ORIGIN=*
```

**IMPORTANTE**: Cambia `JWT_SECRET` por una cadena aleatoria y segura.

### 4. Inicializar la Base de Datos

```bash
npm run init-db
```

Este comando creara todas las tablas necesarias en la base de datos SQLite.

### 5. Iniciar el Servidor

```bash
npm start
```

o para modo desarrollo con auto-reinicio:
```bash
npm run dev
```

### 6. Acceder a la Aplicacion

Abre tu navegador y ve a:
```
http://localhost:3000
```

## Uso de la Aplicacion

### Primer Uso

1. **Registro**: Crea una cuenta con tu nombre, email y contrasena
2. **Login**: Inicia sesion con tus credenciales
3. **Dashboard**: Veras el panel principal con estadisticas y graficos

### Gestion de Gastos

1. Ve a la seccion **Gastos**
2. Haz clic en **Nuevo Gasto**
3. Completa el formulario:
   - Categoria: Selecciona de la lista predefinida
   - Monto: Cantidad gastada
   - Descripcion: Detalles opcionales
   - Fecha: Cuando ocurrio el gasto
   - Tipo: Fijo o Variable
4. Los gastos apareceran en el dashboard y en los graficos

### Gestion de Tarjetas

1. Ve a **Tarjetas de Credito**
2. **Nueva Tarjeta**: Registra tus tarjetas con:
   - Nombre de la tarjeta
   - Limite de credito
   - Saldo actual
   - Tasa de interes
   - Dia de corte
3. **Registrar Pago**: Reduce el saldo al pagar
4. **Registrar Cargo**: Aumenta el saldo al usar la tarjeta

### Sistema de Ahorro

1. Ve a **Ahorro**
2. **Metas de Ahorro**:
   - Crea objetivos especificos
   - Define monto objetivo y plazo
   - Actualiza el progreso regularmente
3. **Planes de Ahorro**:
   - Establece ahorro mensual
   - Define tipo de plazo
   - Activa/desactiva planes

### IA Predictiva

En la seccion **IA Predictiva**, puedes:

1. **Predecir Gastos Futuros**: Obtiene proyecciones de gastos para los proximos meses
2. **Detectar Anomalias**: Identifica gastos inusuales automaticamente
3. **Sugerir Metas de Ahorro**: Recibe recomendaciones personalizadas
4. **Predecir Saldos de Tarjetas**: Ve como evolucionaran tus deudas
5. **Analizar Tendencias**: Comprende tus patrones de gasto

## Estructura del Proyecto

```
finanzas-app/
├── backend/
│   ├── config/
│   │   └── database.js          # Configuracion de SQLite
│   ├── controllers/
│   │   ├── authController.js    # Autenticacion
│   │   ├── gastosController.js  # Gestion de gastos
│   │   ├── tarjetasController.js # Gestion de tarjetas
│   │   ├── ahorroController.js  # Gestion de ahorro
│   │   └── iaController.js      # IA Predictiva
│   ├── middleware/
│   │   └── auth.js              # Middleware de autenticacion
│   ├── routes/
│   │   ├── auth.js              # Rutas de autenticacion
│   │   ├── gastos.js            # Rutas de gastos
│   │   ├── tarjetas.js          # Rutas de tarjetas
│   │   ├── ahorro.js            # Rutas de ahorro
│   │   └── ia.js                # Rutas de IA
│   ├── database/
│   │   ├── schema.sql           # Esquema de base de datos
│   │   ├── init.js              # Script de inicializacion
│   │   └── finanzas.db          # Base de datos SQLite (se crea automaticamente)
│   └── server.js                # Servidor Express
├── frontend/
│   ├── css/
│   │   └── styles.css           # Estilos de la aplicacion
│   ├── js/
│   │   ├── api.js               # Cliente API
│   │   ├── auth.js              # Manejo de autenticacion
│   │   ├── dashboard.js         # Dashboard principal
│   │   ├── gastos.js            # Modulo de gastos
│   │   ├── tarjetas.js          # Modulo de tarjetas
│   │   ├── ahorro.js            # Modulo de ahorro
│   │   ├── ia.js                # Modulo de IA
│   │   └── app.js               # Inicializacion de la app
│   └── index.html               # Pagina principal
├── package.json                 # Dependencias del proyecto
├── .env.example                 # Ejemplo de variables de entorno
├── .env                         # Variables de entorno (crear manualmente)
├── .gitignore                   # Archivos ignorados por git
└── README.md                    # Este archivo
```

## API Endpoints

### Autenticacion
- `POST /api/auth/register` - Registro de usuario
- `POST /api/auth/login` - Inicio de sesion
- `GET /api/auth/profile` - Obtener perfil (requiere token)
- `PUT /api/auth/profile` - Actualizar perfil (requiere token)

### Gastos
- `POST /api/gastos` - Crear gasto
- `GET /api/gastos` - Listar gastos
- `GET /api/gastos/resumen` - Resumen mensual
- `GET /api/gastos/:id` - Obtener gasto por ID
- `PUT /api/gastos/:id` - Actualizar gasto
- `DELETE /api/gastos/:id` - Eliminar gasto

### Tarjetas de Credito
- `POST /api/tarjetas` - Crear tarjeta
- `GET /api/tarjetas` - Listar tarjetas
- `GET /api/tarjetas/:id` - Obtener tarjeta por ID
- `PUT /api/tarjetas/:id` - Actualizar tarjeta
- `DELETE /api/tarjetas/:id` - Eliminar tarjeta
- `POST /api/tarjetas/pago` - Registrar pago
- `POST /api/tarjetas/cargo` - Registrar cargo

### Ahorro
- `POST /api/ahorro/metas` - Crear meta de ahorro
- `GET /api/ahorro/metas` - Listar metas
- `PUT /api/ahorro/metas/:id` - Actualizar meta
- `DELETE /api/ahorro/metas/:id` - Eliminar meta
- `POST /api/ahorro/planes` - Crear plan de ahorro
- `GET /api/ahorro/planes` - Listar planes
- `PUT /api/ahorro/planes/:id` - Actualizar plan
- `DELETE /api/ahorro/planes/:id` - Eliminar plan

### IA Predictiva
- `GET /api/ia/predecir-gastos` - Predecir gastos futuros
- `GET /api/ia/detectar-anomalias` - Detectar anomalias
- `GET /api/ia/sugerir-ahorro` - Sugerir metas de ahorro
- `GET /api/ia/predecir-tarjetas` - Predecir saldos de tarjetas
- `GET /api/ia/analizar-tendencias` - Analizar tendencias
- `GET /api/ia/historial` - Historial de predicciones

## Algoritmos de IA Implementados

### 1. Regresion Lineal (Prediccion de Gastos)
Utiliza el metodo de minimos cuadrados para encontrar la mejor linea de tendencia basada en datos historicos.

### 2. Analisis de Desviacion Estandar (Deteccion de Anomalias)
Identifica valores que se encuentran fuera de 2 desviaciones estandar del promedio historico.

### 3. Modelo 50/30/20 (Sugerencias de Ahorro)
- 50% para necesidades
- 30% para deseos
- 20% para ahorros

### 4. Proyeccion con Interes Compuesto (Tarjetas)
Calcula saldos futuros considerando tasa de interes mensual y pagos promedio.

### 5. Analisis de Tendencias
Compara promedios de diferentes periodos para determinar si los gastos estan aumentando, disminuyendo o se mantienen estables.

## Modificacion y Personalizacion

### Agregar Nuevas Categorias de Gastos

Edita `frontend/js/gastos.js`:
```javascript
this.categorias = [
    'Renta', 'Educacion Propia', 'Educacion Hijos',
    'Tu Nueva Categoria',  // Agrega aqui
    // ...
];
```

### Cambiar Estilos

Edita `frontend/css/styles.css` y modifica las variables CSS:
```css
:root {
    --primary-color: #2563eb;  /* Color principal */
    --success-color: #10b981;  /* Color de exito */
    /* ... */
}
```

### Modificar Algoritmos de IA

Edita `backend/controllers/iaController.js` para ajustar:
- Parametros de prediccion
- Umbrales de deteccion de anomalias
- Formulas de calculo de confianza

## Solucion de Problemas

### Error: "Cannot find module"
```bash
# Reinstalar dependencias
rm -rf node_modules package-lock.json
npm install
```

### Error: "Database locked"
```bash
# Cerrar el servidor y eliminar la base de datos
rm backend/database/finanzas.db
npm run init-db
npm start
```

### Error: "Port already in use"
```bash
# Cambiar el puerto en .env
PORT=3001
```

### Error: "Token invalido"
```bash
# Limpiar localStorage del navegador
# Abrir consola del navegador (F12) y ejecutar:
localStorage.clear();
# Luego recargar la pagina
```

## Seguridad

- Las contrasenas se encriptan con bcrypt antes de almacenarse
- JWT con expiracion configurable
- Base de datos local (sin exposicion a internet)
- Validacion de datos en backend y frontend
- CORS configurable

## Backup de Datos

Para respaldar tus datos, simplemente copia el archivo:
```bash
cp backend/database/finanzas.db backup/finanzas_backup_$(date +%Y%m%d).db
```

Para restaurar:
```bash
cp backup/finanzas_backup_YYYYMMDD.db backend/database/finanzas.db
```

## Desarrollo Futuro

Posibles mejoras que puedes implementar:
- Exportacion de reportes en PDF
- Graficos adicionales
- Notificaciones por email
- Modo oscuro
- Integracion con bancos (API)
- Aplicacion movil
- Sincronizacion en la nube

## Licencia

MIT License - Libre para uso personal y comercial

## Autor

MiniMax Agent

## Soporte

Para preguntas o problemas, revisa:
1. Este README
2. Los comentarios en el codigo
3. La consola del navegador (F12) para errores del frontend
4. Los logs del servidor para errores del backend

---

Desarrollado con JavaScript vanilla para maxima flexibilidad y facilidad de modificacion.
