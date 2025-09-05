// models/Product.js
import mongoose from 'mongoose';

const productSchema = new mongoose.Schema({
  _id: { type: mongoose.Schema.Types.ObjectId, auto: true },
  woocommerceId: { type: Number, unique: true },
  name: { type: String, required: true },
  description: { type: String },
  price: { type: Number, required: true },
  regular_price: { type: Number },
  stock: { type: Number },
  unidad:{type: String, default: 'kg'},
  categories: { type: String },
  status: { type: String },
  tipo: {type:String},
  receta: [{
    idReceta: { type: mongoose.Schema.Types.ObjectId, ref: 'Recetas' },
  }] 
}, { timestamps: true });

const Productos = mongoose.model('Productos', productSchema);
export default Productos;