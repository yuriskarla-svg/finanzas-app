# Guia de Instalacion Rapida

## Aplicacion Financiera con IA Predictiva

### Pasos para Instalar y Ejecutar

1. **Descomprimir el archivo**
   ```bash
   tar -xzf finanzas-app-completa.tar.gz
   cd finanzas-app
   ```

   En Windows, usa 7-Zip o WinRAR para descomprimir.

2. **Instalar dependencias**
   ```bash
   npm install
   ```

3. **Inicializar base de datos**
   ```bash
   npm run init-db
   ```

4. **Iniciar el servidor**
   ```bash
   npm start
   ```

5. **Abrir en navegador**
   ```
   http://localhost:3000
   ```

### Scripts disponibles

- `npm start` - Inicia el servidor de produccion
- `npm run dev` - Inicia en modo desarrollo con auto-reinicio
- `npm run init-db` - Crea/recrea la base de datos

### Estructura incluida

- Backend completo con Node.js + Express
- Frontend con HTML + CSS + JavaScript vanilla
- 6 algoritmos de IA predictiva
- Base de datos SQLite
- Sistema de autenticacion JWT
- Documentacion completa (README.md)

### Solución de problemas

Si npm install falla:
```bash
npm install --legacy-peer-deps
```

Si el puerto 3000 está ocupado:
Edita `.env` y cambia PORT=3000 a PORT=3001

### Funcionalidades

- Gestion de gastos fijos y variables
- Control de tarjetas de credito
- Metas y planes de ahorro
- Predicciones financieras con IA
- Dashboard interactivo
- Graficos y reportes

Todo el codigo es modificable y está comentado para facilitar personalizacion.
