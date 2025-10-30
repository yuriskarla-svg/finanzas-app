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


