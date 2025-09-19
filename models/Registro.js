const mongoose = require('mongoose');

const RegistroSchema = new mongoose.Schema({
    id: {
        type: Number,
        required: true,
        unique: true,
    },
    nombreCompleto: {
        type: String,
        required: true,
    },
    fechaNacimiento: {
        type: Date,
        required: true,
    },
    edad: {
        type: Number,
        required: true,
    },
    esMayorDeEdad: {
        type: Boolean,
        required: true,
    }
});

module.exports = mongoose.model('Registro', RegistroSchema);