import mongoose from "mongoose";

const materiaPrimaSchema = new mongoose.Schema({
    nombre: { type: String, required: true },
    SKU: { type: String, required: false, unique: true }, 
    precio: { type: Number, required: true },
    precioVenta: { type: Number, required: true }, // Precio de venta al público
    imagen: { type: String, required: false }, // URL de la imagen
    stock: { type: Number, required: true, default: 0 },
    venta:{type: Number, required: false, default: 0},
    desperdicio:{type: Number, required: false, default: 0},
    stockMinimo: { type: Number, required: true, default: 0 },
    unidad: { type: String, required: true }, // Ejemplo: "kg",
    proveedor: { type: String, required: false },
    categoria: { type: String, required: true }, // Ejemplo: "Lácteos", "Carnes", etc.
    }, { collection: 'MateriaPrima' });

const MateriaPrima = mongoose.model('MateriaPrima', materiaPrimaSchema);
export default MateriaPrima;