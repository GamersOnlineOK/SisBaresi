import  Mongoose  from "mongoose";

const clienteSchema = new Mongoose.Schema({
    nombre: { type: String, required: true },
    apellido: { type: String, required: true },
    empresa: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    telefono: { type: String, required: true },
    localidad: { type: String, required: true },
    direccion: { type: String, required: true },
    fechaRegistro: { type: Date, default: Date.now },
    estado: { type: String, enum: ['activo', 'inactivo'], default:
    'activo' },
}, { collection: 'Clientes' });

const Cliente = Mongoose.model('Cliente', clienteSchema);
export default Cliente;