const db = require('../config/database');

class AhorroController {
    async crearMeta(req, res) {
        try {
            const { nombre, monto_objetivo, monto_actual, fecha_objetivo, tipo_plazo } = req.body;

            if (!nombre || !monto_objetivo || !tipo_plazo) {
                return res.status(400).json({ error: 'Nombre, monto objetivo y tipo de plazo son requeridos' });
            }

            const result = await db.run(
                'INSERT INTO metas_ahorro (usuario_id, nombre, monto_objetivo, monto_actual, fecha_objetivo, tipo_plazo) VALUES (?, ?, ?, ?, ?, ?)',
                [req.userId, nombre, monto_objetivo, monto_actual || 0, fecha_objetivo, tipo_plazo]
            );

            res.status(201).json({
                message: 'Meta de ahorro creada exitosamente',
                meta: { id: result.id, ...req.body }
            });
        } catch (error) {
            console.error('Error al crear meta:', error);
            res.status(500).json({ error: 'Error al crear meta de ahorro' });
        }
    }

    async listarMetas(req, res) {
        try {
            const { tipo_plazo } = req.query;
            let query = 'SELECT * FROM metas_ahorro WHERE usuario_id = ?';
            const params = [req.userId];

            if (tipo_plazo) {
                query += ' AND tipo_plazo = ?';
                params.push(tipo_plazo);
            }

            query += ' ORDER BY fecha_objetivo ASC';

            const metas = await db.all(query, params);

            const metasConProgreso = metas.map(m => ({
                ...m,
                progreso: ((m.monto_actual / m.monto_objetivo) * 100).toFixed(2),
                faltante: m.monto_objetivo - m.monto_actual
            }));

            res.json({ metas: metasConProgreso });
        } catch (error) {
            console.error('Error al listar metas:', error);
            res.status(500).json({ error: 'Error al obtener metas' });
        }
    }

    async actualizarMeta(req, res) {
        try {
            const { nombre, monto_objetivo, monto_actual, fecha_objetivo, tipo_plazo } = req.body;

            await db.run(
                'UPDATE metas_ahorro SET nombre = ?, monto_objetivo = ?, monto_actual = ?, fecha_objetivo = ?, tipo_plazo = ? WHERE id = ? AND usuario_id = ?',
                [nombre, monto_objetivo, monto_actual, fecha_objetivo, tipo_plazo, req.params.id, req.userId]
            );

            res.json({ message: 'Meta actualizada exitosamente' });
        } catch (error) {
            console.error('Error al actualizar meta:', error);
            res.status(500).json({ error: 'Error al actualizar meta' });
        }
    }

    async eliminarMeta(req, res) {
        try {
            await db.run(
                'DELETE FROM metas_ahorro WHERE id = ? AND usuario_id = ?',
                [req.params.id, req.userId]
            );

            res.json({ message: 'Meta eliminada exitosamente' });
        } catch (error) {
            console.error('Error al eliminar meta:', error);
            res.status(500).json({ error: 'Error al eliminar meta' });
        }
    }

    async crearPlan(req, res) {
        try {
            const { nombre, descripcion, monto_mensual, tipo_plazo, fecha_inicio } = req.body;

            if (!nombre || !monto_mensual || !tipo_plazo || !fecha_inicio) {
                return res.status(400).json({ error: 'Todos los campos son requeridos' });
            }

            const result = await db.run(
                'INSERT INTO planes_ahorro (usuario_id, nombre, descripcion, monto_mensual, tipo_plazo, fecha_inicio) VALUES (?, ?, ?, ?, ?, ?)',
                [req.userId, nombre, descripcion || '', monto_mensual, tipo_plazo, fecha_inicio]
            );

            res.status(201).json({
                message: 'Plan de ahorro creado exitosamente',
                plan: { id: result.id, ...req.body }
            });
        } catch (error) {
            console.error('Error al crear plan:', error);
            res.status(500).json({ error: 'Error al crear plan de ahorro' });
        }
    }

    async listarPlanes(req, res) {
        try {
            const planes = await db.all(
                'SELECT * FROM planes_ahorro WHERE usuario_id = ? ORDER BY fecha_inicio DESC',
                [req.userId]
            );

            res.json({ planes });
        } catch (error) {
            console.error('Error al listar planes:', error);
            res.status(500).json({ error: 'Error al obtener planes' });
        }
    }

    async actualizarPlan(req, res) {
        try {
            const { nombre, descripcion, monto_mensual, tipo_plazo, activo } = req.body;

            await db.run(
                'UPDATE planes_ahorro SET nombre = ?, descripcion = ?, monto_mensual = ?, tipo_plazo = ?, activo = ? WHERE id = ? AND usuario_id = ?',
                [nombre, descripcion, monto_mensual, tipo_plazo, activo, req.params.id, req.userId]
            );

            res.json({ message: 'Plan actualizado exitosamente' });
        } catch (error) {
            console.error('Error al actualizar plan:', error);
            res.status(500).json({ error: 'Error al actualizar plan' });
        }
    }

    async eliminarPlan(req, res) {
        try {
            await db.run(
                'DELETE FROM planes_ahorro WHERE id = ? AND usuario_id = ?',
                [req.params.id, req.userId]
            );

            res.json({ message: 'Plan eliminado exitosamente' });
        } catch (error) {
            console.error('Error al eliminar plan:', error);
            res.status(500).json({ error: 'Error al eliminar plan' });
        }
    }
}

module.exports = new AhorroController();
