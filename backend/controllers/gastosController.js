const db = require('../config/database');

class GastosController {
    async crear(req, res) {
        try {
            const { categoria, monto, descripcion, fecha, tipo } = req.body;

            if (!categoria || !monto || !fecha || !tipo) {
                return res.status(400).json({ error: 'Campos requeridos: categoria, monto, fecha, tipo' });
            }

            const result = await db.run(
                'INSERT INTO gastos (usuario_id, categoria, monto, descripcion, fecha, tipo) VALUES (?, ?, ?, ?, ?, ?)',
                [req.userId, categoria, monto, descripcion || '', fecha, tipo]
            );

            res.status(201).json({
                message: 'Gasto registrado exitosamente',
                gasto: { id: result.id, ...req.body }
            });
        } catch (error) {
            console.error('Error al crear gasto:', error);
            res.status(500).json({ error: 'Error al registrar gasto' });
        }
    }

    async listar(req, res) {
        try {
            const { mes, anio, tipo, categoria } = req.query;
            let query = 'SELECT * FROM gastos WHERE usuario_id = ?';
            const params = [req.userId];

            if (mes && anio) {
                query += ' AND strftime("%m", fecha) = ? AND strftime("%Y", fecha) = ?';
                params.push(mes.padStart(2, '0'), anio);
            }

            if (tipo) {
                query += ' AND tipo = ?';
                params.push(tipo);
            }

            if (categoria) {
                query += ' AND categoria = ?';
                params.push(categoria);
            }

            query += ' ORDER BY fecha DESC';

            const gastos = await db.all(query, params);
            res.json({ gastos });
        } catch (error) {
            console.error('Error al listar gastos:', error);
            res.status(500).json({ error: 'Error al obtener gastos' });
        }
    }

    async obtenerPorId(req, res) {
        try {
            const gasto = await db.get(
                'SELECT * FROM gastos WHERE id = ? AND usuario_id = ?',
                [req.params.id, req.userId]
            );

            if (!gasto) {
                return res.status(404).json({ error: 'Gasto no encontrado' });
            }

            res.json({ gasto });
        } catch (error) {
            console.error('Error al obtener gasto:', error);
            res.status(500).json({ error: 'Error al obtener gasto' });
        }
    }

    async actualizar(req, res) {
        try {
            const { categoria, monto, descripcion, fecha, tipo } = req.body;

            await db.run(
                'UPDATE gastos SET categoria = ?, monto = ?, descripcion = ?, fecha = ?, tipo = ? WHERE id = ? AND usuario_id = ?',
                [categoria, monto, descripcion, fecha, tipo, req.params.id, req.userId]
            );

            res.json({ message: 'Gasto actualizado exitosamente' });
        } catch (error) {
            console.error('Error al actualizar gasto:', error);
            res.status(500).json({ error: 'Error al actualizar gasto' });
        }
    }

    async eliminar(req, res) {
        try {
            await db.run(
                'DELETE FROM gastos WHERE id = ? AND usuario_id = ?',
                [req.params.id, req.userId]
            );

            res.json({ message: 'Gasto eliminado exitosamente' });
        } catch (error) {
            console.error('Error al eliminar gasto:', error);
            res.status(500).json({ error: 'Error al eliminar gasto' });
        }
    }

    async obtenerResumenMensual(req, res) {
        try {
            const { mes, anio } = req.query;
            const mesActual = mes || new Date().getMonth() + 1;
            const anioActual = anio || new Date().getFullYear();

            const resumen = await db.all(`
                SELECT 
                    categoria,
                    tipo,
                    SUM(monto) as total,
                    COUNT(*) as cantidad
                FROM gastos 
                WHERE usuario_id = ? 
                    AND strftime('%m', fecha) = ? 
                    AND strftime('%Y', fecha) = ?
                GROUP BY categoria, tipo
                ORDER BY total DESC
            `, [req.userId, mesActual.toString().padStart(2, '0'), anioActual.toString()]);

            const totalGeneral = await db.get(`
                SELECT 
                    SUM(monto) as total,
                    SUM(CASE WHEN tipo = 'fijo' THEN monto ELSE 0 END) as total_fijos,
                    SUM(CASE WHEN tipo = 'variable' THEN monto ELSE 0 END) as total_variables
                FROM gastos 
                WHERE usuario_id = ? 
                    AND strftime('%m', fecha) = ? 
                    AND strftime('%Y', fecha) = ?
            `, [req.userId, mesActual.toString().padStart(2, '0'), anioActual.toString()]);

            res.json({
                resumen,
                totales: totalGeneral,
                mes: mesActual,
                anio: anioActual
            });
        } catch (error) {
            console.error('Error al obtener resumen:', error);
            res.status(500).json({ error: 'Error al obtener resumen' });
        }
    }
}

module.exports = new GastosController();
