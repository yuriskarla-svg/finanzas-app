const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../config/database');

class AuthController {
    async register(req, res) {
        try {
            const { nombre, email, password } = req.body;

            if (!nombre || !email || !password) {
                return res.status(400).json({ error: 'Todos los campos son requeridos' });
            }

            const existingUser = await db.get('SELECT * FROM usuarios WHERE email = ?', [email]);
            
            if (existingUser) {
                return res.status(400).json({ error: 'El usuario ya existe' });
            }

            const hashedPassword = await bcrypt.hash(password, 10);
            
            const result = await db.run(
                'INSERT INTO usuarios (nombre, email, password_hash) VALUES (?, ?, ?)',
                [nombre, email, hashedPassword]
            );

            const token = jwt.sign(
                { userId: result.id },
                process.env.JWT_SECRET,
                { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
            );

            res.status(201).json({
                message: 'Usuario registrado exitosamente',
                token,
                user: { id: result.id, nombre, email }
            });
        } catch (error) {
            console.error('Error en registro:', error);
            res.status(500).json({ error: 'Error al registrar usuario' });
        }
    }

    async login(req, res) {
        try {
            const { email, password } = req.body;

            if (!email || !password) {
                return res.status(400).json({ error: 'Email y password son requeridos' });
            }

            const user = await db.get('SELECT * FROM usuarios WHERE email = ?', [email]);
            
            if (!user) {
                return res.status(401).json({ error: 'Credenciales invalidas' });
            }

            const isValidPassword = await bcrypt.compare(password, user.password_hash);
            
            if (!isValidPassword) {
                return res.status(401).json({ error: 'Credenciales invalidas' });
            }

            const token = jwt.sign(
                { userId: user.id },
                process.env.JWT_SECRET,
                { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
            );

            res.json({
                message: 'Inicio de sesion exitoso',
                token,
                user: { id: user.id, nombre: user.nombre, email: user.email }
            });
        } catch (error) {
            console.error('Error en login:', error);
            res.status(500).json({ error: 'Error al iniciar sesion' });
        }
    }

    async getProfile(req, res) {
        try {
            const user = await db.get(
                'SELECT id, nombre, email, created_at FROM usuarios WHERE id = ?',
                [req.userId]
            );
            
            if (!user) {
                return res.status(404).json({ error: 'Usuario no encontrado' });
            }

            res.json({ user });
        } catch (error) {
            console.error('Error al obtener perfil:', error);
            res.status(500).json({ error: 'Error al obtener perfil' });
        }
    }

    async updateProfile(req, res) {
        try {
            const { nombre, email } = req.body;

            if (!nombre && !email) {
                return res.status(400).json({ error: 'Debe proporcionar al menos un campo para actualizar' });
            }

            let query = 'UPDATE usuarios SET ';
            const params = [];
            
            if (nombre) {
                query += 'nombre = ?';
                params.push(nombre);
            }
            
            if (email) {
                if (nombre) query += ', ';
                query += 'email = ?';
                params.push(email);
            }
            
            query += ' WHERE id = ?';
            params.push(req.userId);

            await db.run(query, params);

            const updatedUser = await db.get(
                'SELECT id, nombre, email FROM usuarios WHERE id = ?',
                [req.userId]
            );

            res.json({
                message: 'Perfil actualizado exitosamente',
                user: updatedUser
            });
        } catch (error) {
            console.error('Error al actualizar perfil:', error);
            res.status(500).json({ error: 'Error al actualizar perfil' });
        }
    }

    async changePassword(req, res) {
        try {
            const { currentPassword, newPassword } = req.body;

            if (!currentPassword || !newPassword) {
                return res.status(400).json({ error: 'Se requiere la contrasena actual y la nueva' });
            }

            if (newPassword.length < 6) {
                return res.status(400).json({ error: 'La nueva contrasena debe tener al menos 6 caracteres' });
            }

            const user = await db.get('SELECT * FROM usuarios WHERE id = ?', [req.userId]);
            
            if (!user) {
                return res.status(404).json({ error: 'Usuario no encontrado' });
            }

            const isValidPassword = await bcrypt.compare(currentPassword, user.password_hash);
            
            if (!isValidPassword) {
                return res.status(401).json({ error: 'La contrasena actual es incorrecta' });
            }

            const hashedPassword = await bcrypt.hash(newPassword, 10);
            
            await db.run(
                'UPDATE usuarios SET password_hash = ? WHERE id = ?',
                [hashedPassword, req.userId]
            );

            res.json({ message: 'Contrasena actualizada exitosamente' });
        } catch (error) {
            console.error('Error al cambiar contrasena:', error);
            res.status(500).json({ error: 'Error al cambiar contrasena' });
        }
    }

    async deleteAccount(req, res) {
        try {
            const { password } = req.body;

            if (!password) {
                return res.status(400).json({ error: 'Se requiere la contrasena para eliminar la cuenta' });
            }

            const user = await db.get('SELECT * FROM usuarios WHERE id = ?', [req.userId]);
            
            if (!user) {
                return res.status(404).json({ error: 'Usuario no encontrado' });
            }

            const isValidPassword = await bcrypt.compare(password, user.password_hash);
            
            if (!isValidPassword) {
                return res.status(401).json({ error: 'Contrasena incorrecta' });
            }

            // Eliminar datos del usuario (en orden por dependencias)
            await db.run('DELETE FROM predicciones WHERE usuario_id = ?', [req.userId]);
            await db.run('DELETE FROM consultas_credito WHERE usuario_id = ?', [req.userId]);
            await db.run('DELETE FROM metas_credito WHERE usuario_id = ?', [req.userId]);
            await db.run('DELETE FROM alertas_credito WHERE usuario_id = ?', [req.userId]);
            await db.run('DELETE FROM factores_credito WHERE usuario_id = ?', [req.userId]);
            await db.run('DELETE FROM pagos_programados WHERE usuario_id = ?', [req.userId]);
            await db.run('DELETE FROM historial_score WHERE usuario_id = ?', [req.userId]);
            await db.run('DELETE FROM planes_ahorro WHERE usuario_id = ?', [req.userId]);
            await db.run('DELETE FROM metas_ahorro WHERE usuario_id = ?', [req.userId]);
            await db.run('DELETE FROM pagos_tarjetas WHERE tarjeta_id IN (SELECT id FROM tarjetas WHERE usuario_id = ?)', [req.userId]);
            await db.run('DELETE FROM cargos_tarjetas WHERE tarjeta_id IN (SELECT id FROM tarjetas WHERE usuario_id = ?)', [req.userId]);
            await db.run('DELETE FROM tarjetas WHERE usuario_id = ?', [req.userId]);
            await db.run('DELETE FROM gastos WHERE usuario_id = ?', [req.userId]);
            await db.run('DELETE FROM usuarios WHERE id = ?', [req.userId]);

            res.json({ message: 'Cuenta eliminada exitosamente' });
        } catch (error) {
            console.error('Error al eliminar cuenta:', error);
            res.status(500).json({ error: 'Error al eliminar cuenta' });
        }
    }
}

module.exports = new AuthController();
