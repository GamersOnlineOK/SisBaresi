import mongoose from "mongoose";

const recetaSchema = new mongoose.Schema({
    idProducto: { type: String, required: true },
    receta: [
            {
                ingredientes: {
                type: mongoose.Schema.Types.ObjectId,
                ref: 'MateriaPrima',
                required: true
                },
                cantidad: { 
                    type: Number, 
                    required: true 
                }
        }
    ]
    
}, { timestamps: true });
recetaSchema.methods.descuentaStock = async function() {
    const MateriaPrima = mongoose.model('MateriaPrima');
    
    // Iterar sobre cada elemento del array receta
    for (const item of this.receta) {
        const materiaPrima = await MateriaPrima.findById(item.ingredientes);
        if (materiaPrima) {
            materiaPrima.stock -= item.cantidad;
            await materiaPrima.save();
        }
    }
}
const Receta = mongoose.model('Recetas', recetaSchema);
export default Receta;