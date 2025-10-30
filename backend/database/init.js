const sqlite3 = require('sqlite3').verbose();
const fs = require('fs');
const path = require('path');

const DB_PATH = path.join(__dirname, 'finanzas.db');
const SCHEMA_PATH = path.join(__dirname, 'schema.sql');

function initDatabase() {
    return new Promise((resolve, reject) => {
        const db = new sqlite3.Database(DB_PATH, (err) => {
            if (err) {
                console.error('Error al conectar con la base de datos:', err.message);
                reject(err);
                return;
            }
            console.log('Conectado a la base de datos SQLite.');
        });

        const schema = fs.readFileSync(SCHEMA_PATH, 'utf8');
        
        db.exec(schema, (err) => {
            if (err) {
                console.error('Error al crear las tablas:', err.message);
                reject(err);
                return;
            }
            console.log('Base de datos inicializada correctamente.');
            
            db.close((err) => {
                if (err) {
                    console.error('Error al cerrar la base de datos:', err.message);
                    reject(err);
                    return;
                }
                console.log('Conexion cerrada.');
                resolve();
            });
        });
    });
}

if (require.main === module) {
    initDatabase()
        .then(() => {
            console.log('Inicializacion completada.');
            process.exit(0);
        })
        .catch((err) => {
            console.error('Error en la inicializacion:', err);
            process.exit(1);
        });
}

module.exports = initDatabase;
