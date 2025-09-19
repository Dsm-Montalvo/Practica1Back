const express = require('express');
const router = express.Router();
const Registro = require('../models/Registro');

// --- Función para calcular la edad y si es mayor de edad ---
const calcularDatosEdad = (fechaNacimiento) => {
    const hoy = new Date();
    const cumpleanos = new Date(fechaNacimiento);
    let edad = hoy.getFullYear() - cumpleanos.getFullYear();
    const m = hoy.getMonth() - cumpleanos.getMonth();
    if (m < 0 || (m === 0 && hoy.getDate() < cumpleanos.getDate())) {
        edad--;
    }
    return {
        edad,
        esMayorDeEdad: edad >= 18
    };
};

// OBTENER TODOS LOS REGISTROS
router.get('/', async (req, res) => {
    try {
        const registros = await Registro.find().sort({ id: 1 });
        res.json(registros);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// CREAR UN REGISTRO
router.post('/', async (req, res) => {
    const { nombreCompleto, fechaNacimiento } = req.body;

    try {
        // Encontrar el ID más alto y sumarle 1
        const ultimoRegistro = await Registro.findOne().sort({ id: -1 });
        const nuevoId = ultimoRegistro ? ultimoRegistro.id + 1 : 1;

        const datosEdad = calcularDatosEdad(fechaNacimiento);

        const nuevoRegistro = new Registro({
            id: nuevoId,
            nombreCompleto,
            fechaNacimiento,
            edad: datosEdad.edad,
            esMayorDeEdad: datosEdad.esMayorDeEdad
        });

        const registroGuardado = await nuevoRegistro.save();
        res.status(201).json(registroGuardado);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// ACTUALIZAR UN REGISTRO
router.put('/:id', async (req, res) => {
    const { nombreCompleto, fechaNacimiento } = req.body;
    try {
        const datosEdad = calcularDatosEdad(fechaNacimiento);
        const updatedData = {
            nombreCompleto,
            fechaNacimiento,
            edad: datosEdad.edad,
            esMayorDeEdad: datosEdad.esMayorDeEdad
        };

        const registroActualizado = await Registro.findOneAndUpdate(
            { id: req.params.id },
            updatedData,
            { new: true }
        );
        if (!registroActualizado) return res.status(404).json({ message: "Registro no encontrado" });
        res.json(registroActualizado);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// ELIMINAR UN REGISTRO Y REAJUSTAR IDs
router.delete('/:id', async (req, res) => {
    const idAEliminar = parseInt(req.params.id);
    try {
        const registroEliminado = await Registro.findOneAndDelete({ id: idAEliminar });
        if (!registroEliminado) return res.status(404).json({ message: "Registro no encontrado" });

        // Reajustar IDs de los registros posteriores
        await Registro.updateMany(
            { id: { $gt: idAEliminar } },
            { $inc: { id: -1 } }
        );

        res.json({ message: 'Registro eliminado y IDs reajustados' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;