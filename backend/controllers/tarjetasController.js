const db = require('../config/database');

class TarjetasController {
    async crear(req, res) {
        try {
            const { nombre, limite, saldo_actual, tasa_interes, fecha_corte } = req.body;

            if (!nombre || !limite) {
                return res.status(400).json({ error: 'Nombre y limite son requeridos' });
            }

            const result = await db.run(
                'INSERT INTO tarjetas_credito (usuario_id, nombre, limite, saldo_actual, tasa_interes, fecha_corte) VALUES (?, ?, ?, ?, ?, ?)',
                [req.userId, nombre, limite, saldo_actual || 0, tasa_interes || 0, fecha_corte || null]
            );

            res.status(201).json({
                message: 'Tarjeta registrada exitosamente',
                tarjeta: { id: result.id, ...req.body }
            });
        } catch (error) {
            console.error('Error al crear tarjeta:', error);
            res.status(500).json({ error: 'Error al registrar tarjeta' });
        }
    }

    async listar(req, res) {
        try {
            const tarjetas = await db.all(
                'SELECT * FROM tarjetas_credito WHERE usuario_id = ? ORDER BY created_at DESC',
                [req.userId]
            );

            const tarjetasConCredito = tarjetas.map(t => ({
                ...t,
                credito_disponible: t.limite - t.saldo_actual,
                porcentaje_uso: ((t.saldo_actual / t.limite) * 100).toFixed(2)
            }));

            res.json({ tarjetas: tarjetasConCredito });
        } catch (error) {
            console.error('Error al listar tarjetas:', error);
            res.status(500).json({ error: 'Error al obtener tarjetas' });
        }
    }

    async obtenerPorId(req, res) {
        try {
            const tarjeta = await db.get(
                'SELECT * FROM tarjetas_credito WHERE id = ? AND usuario_id = ?',
                [req.params.id, req.userId]
            );

            if (!tarjeta) {
                return res.status(404).json({ error: 'Tarjeta no encontrada' });
            }

            const pagos = await db.all(
                'SELECT * FROM pagos_tarjetas WHERE tarjeta_id = ? ORDER BY fecha DESC LIMIT 10',
                [req.params.id]
            );

            res.json({ 
                tarjeta: {
                    ...tarjeta,
                    credito_disponible: tarjeta.limite - tarjeta.saldo_actual
                },
                pagos
            });
        } catch (error) {
            console.error('Error al obtener tarjeta:', error);
            res.status(500).json({ error: 'Error al obtener tarjeta' });
        }
    }

    async actualizar(req, res) {
        try {
            const { nombre, limite, saldo_actual, tasa_interes, fecha_corte } = req.body;

            await db.run(
                'UPDATE tarjetas_credito SET nombre = ?, limite = ?, saldo_actual = ?, tasa_interes = ?, fecha_corte = ? WHERE id = ? AND usuario_id = ?',
                [nombre, limite, saldo_actual, tasa_interes, fecha_corte, req.params.id, req.userId]
            );

            res.json({ message: 'Tarjeta actualizada exitosamente' });
        } catch (error) {
            console.error('Error al actualizar tarjeta:', error);
            res.status(500).json({ error: 'Error al actualizar tarjeta' });
        }
    }

    async eliminar(req, res) {
        try {
            await db.run(
                'DELETE FROM tarjetas_credito WHERE id = ? AND usuario_id = ?',
                [req.params.id, req.userId]
            );

            res.json({ message: 'Tarjeta eliminada exitosamente' });
        } catch (error) {
            console.error('Error al eliminar tarjeta:', error);
            res.status(500).json({ error: 'Error al eliminar tarjeta' });
        }
    }

    async registrarPago(req, res) {
        try {
            const { tarjeta_id, monto, fecha, concepto } = req.body;

            if (!tarjeta_id || !monto || !fecha) {
                return res.status(400).json({ error: 'Tarjeta ID, monto y fecha son requeridos' });
            }

            const tarjeta = await db.get(
                'SELECT * FROM tarjetas_credito WHERE id = ? AND usuario_id = ?',
                [tarjeta_id, req.userId]
            );

            if (!tarjeta) {
                return res.status(404).json({ error: 'Tarjeta no encontrada' });
            }

            const result = await db.run(
                'INSERT INTO pagos_tarjetas (tarjeta_id, monto, fecha, concepto) VALUES (?, ?, ?, ?)',
                [tarjeta_id, monto, fecha, concepto || '']
            );

            const nuevoSaldo = tarjeta.saldo_actual - monto;
            await db.run(
                'UPDATE tarjetas_credito SET saldo_actual = ? WHERE id = ?',
                [nuevoSaldo, tarjeta_id]
            );

            res.status(201).json({
                message: 'Pago registrado exitosamente',
                pago: { id: result.id, ...req.body }
            });
        } catch (error) {
            console.error('Error al registrar pago:', error);
            res.status(500).json({ error: 'Error al registrar pago' });
        }
    }

    async registrarCargo(req, res) {
        try {
            const { tarjeta_id, monto } = req.body;

            if (!tarjeta_id || !monto) {
                return res.status(400).json({ error: 'Tarjeta ID y monto son requeridos' });
            }

            const tarjeta = await db.get(
                'SELECT * FROM tarjetas_credito WHERE id = ? AND usuario_id = ?',
                [tarjeta_id, req.userId]
            );

            if (!tarjeta) {
                return res.status(404).json({ error: 'Tarjeta no encontrada' });
            }

            const nuevoSaldo = tarjeta.saldo_actual + monto;

            if (nuevoSaldo > tarjeta.limite) {
                return res.status(400).json({ error: 'El cargo excede el limite de credito' });
            }

            await db.run(
                'UPDATE tarjetas_credito SET saldo_actual = ? WHERE id = ?',
                [nuevoSaldo, tarjeta_id]
            );

            res.json({
                message: 'Cargo registrado exitosamente',
                nuevo_saldo: nuevoSaldo
            });
        } catch (error) {
            console.error('Error al registrar cargo:', error);
            res.status(500).json({ error: 'Error al registrar cargo' });
        }
    }
}

module.exports = new TarjetasController();
