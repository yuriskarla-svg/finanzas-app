-- Esquema de Base de Datos para Aplicación Financiera

-- Tabla de Usuarios
CREATE TABLE IF NOT EXISTS usuarios (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nombre TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Tabla de Gastos
CREATE TABLE IF NOT EXISTS gastos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    usuario_id INTEGER NOT NULL,
    categoria TEXT NOT NULL,
    monto REAL NOT NULL,
    descripcion TEXT,
    fecha DATE NOT NULL,
    tipo TEXT NOT NULL CHECK(tipo IN ('fijo', 'variable')),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE
);

-- Tabla de Tarjetas de Crédito
CREATE TABLE IF NOT EXISTS tarjetas_credito (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    usuario_id INTEGER NOT NULL,
    nombre TEXT NOT NULL,
    limite REAL NOT NULL,
    saldo_actual REAL DEFAULT 0,
    tasa_interes REAL DEFAULT 0,
    fecha_corte INTEGER,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE
);

-- Tabla de Pagos de Tarjetas
CREATE TABLE IF NOT EXISTS pagos_tarjetas (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    tarjeta_id INTEGER NOT NULL,
    monto REAL NOT NULL,
    fecha DATE NOT NULL,
    concepto TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (tarjeta_id) REFERENCES tarjetas_credito(id) ON DELETE CASCADE
);

-- Tabla de Metas de Ahorro
CREATE TABLE IF NOT EXISTS metas_ahorro (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    usuario_id INTEGER NOT NULL,
    nombre TEXT NOT NULL,
    monto_objetivo REAL NOT NULL,
    monto_actual REAL DEFAULT 0,
    fecha_objetivo DATE,
    tipo_plazo TEXT CHECK(tipo_plazo IN ('corto', 'mediano', 'largo')),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE
);

-- Tabla de Planes de Ahorro
CREATE TABLE IF NOT EXISTS planes_ahorro (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    usuario_id INTEGER NOT NULL,
    nombre TEXT NOT NULL,
    descripcion TEXT,
    monto_mensual REAL NOT NULL,
    tipo_plazo TEXT CHECK(tipo_plazo IN ('corto', 'mediano', 'largo')),
    fecha_inicio DATE NOT NULL,
    activo INTEGER DEFAULT 1,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE
);

-- Tabla de Patrones de Gastos (para IA)
CREATE TABLE IF NOT EXISTS patrones_gastos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    usuario_id INTEGER NOT NULL,
    categoria TEXT NOT NULL,
    promedio_mensual REAL DEFAULT 0,
    tendencia TEXT,
    ultima_actualizacion DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE
);

-- Tabla de Predicciones de IA
CREATE TABLE IF NOT EXISTS predicciones_ai (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    usuario_id INTEGER NOT NULL,
    tipo_prediccion TEXT NOT NULL,
    datos_entrada TEXT,
    resultado TEXT,
    confianza REAL,
    fecha_creacion DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE
);

-- Tabla de Score Crediticio
CREATE TABLE IF NOT EXISTS score_crediticio (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    usuario_id INTEGER NOT NULL,
    score INTEGER NOT NULL CHECK(score >= 300 AND score <= 850),
    fecha DATE NOT NULL,
    nota TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE
);

-- Tabla de Factores de Crédito
CREATE TABLE IF NOT EXISTS factores_credito (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    usuario_id INTEGER NOT NULL,
    factor TEXT NOT NULL,
    valor REAL NOT NULL,
    peso REAL DEFAULT 0,
    ultima_actualizacion DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE
);

-- Tabla de Pagos Programados
CREATE TABLE IF NOT EXISTS pagos_programados (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    tarjeta_id INTEGER NOT NULL,
    fecha_pago DATE NOT NULL,
    monto REAL NOT NULL,
    pagado INTEGER DEFAULT 0,
    fecha_pago_real DATE,
    nota TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (tarjeta_id) REFERENCES tarjetas_credito(id) ON DELETE CASCADE
);

-- Tabla de Metas de Crédito
CREATE TABLE IF NOT EXISTS metas_credito (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    usuario_id INTEGER NOT NULL,
    score_objetivo INTEGER NOT NULL CHECK(score_objetivo >= 300 AND score_objetivo <= 850),
    fecha_objetivo DATE,
    score_actual INTEGER,
    progreso REAL DEFAULT 0,
    activa INTEGER DEFAULT 1,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE
);

-- Tabla de Historial de Consultas
CREATE TABLE IF NOT EXISTS historial_consultas (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    usuario_id INTEGER NOT NULL,
    fecha_consulta DATE NOT NULL,
    tipo_consulta TEXT NOT NULL,
    entidad TEXT,
    impacto TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE
);

-- Tabla de Alertas de Crédito
CREATE TABLE IF NOT EXISTS alertas_credito (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    usuario_id INTEGER NOT NULL,
    tipo_alerta TEXT NOT NULL,
    mensaje TEXT NOT NULL,
    prioridad TEXT DEFAULT 'media',
    leida INTEGER DEFAULT 0,
    fecha_alerta DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE
);

-- Índices para mejorar el rendimiento
CREATE INDEX IF NOT EXISTS idx_gastos_usuario ON gastos(usuario_id);
CREATE INDEX IF NOT EXISTS idx_gastos_fecha ON gastos(fecha);
CREATE INDEX IF NOT EXISTS idx_gastos_categoria ON gastos(categoria);
CREATE INDEX IF NOT EXISTS idx_tarjetas_usuario ON tarjetas_credito(usuario_id);
CREATE INDEX IF NOT EXISTS idx_metas_usuario ON metas_ahorro(usuario_id);
CREATE INDEX IF NOT EXISTS idx_planes_usuario ON planes_ahorro(usuario_id);
CREATE INDEX IF NOT EXISTS idx_predicciones_usuario ON predicciones_ai(usuario_id);
CREATE INDEX IF NOT EXISTS idx_score_usuario ON score_crediticio(usuario_id);
CREATE INDEX IF NOT EXISTS idx_score_fecha ON score_crediticio(fecha);
CREATE INDEX IF NOT EXISTS idx_factores_usuario ON factores_credito(usuario_id);
CREATE INDEX IF NOT EXISTS idx_pagos_prog_tarjeta ON pagos_programados(tarjeta_id);
CREATE INDEX IF NOT EXISTS idx_pagos_prog_fecha ON pagos_programados(fecha_pago);
CREATE INDEX IF NOT EXISTS idx_metas_credito_usuario ON metas_credito(usuario_id);
CREATE INDEX IF NOT EXISTS idx_consultas_usuario ON historial_consultas(usuario_id);
CREATE INDEX IF NOT EXISTS idx_alertas_usuario ON alertas_credito(usuario_id);
