// models/Order.js
import mongoose from 'mongoose';

const orderSchema = new mongoose.Schema({
  _id: { type: mongoose.Schema.Types.ObjectId, auto: true },
  woocommerceId: { type: Number, required: true, unique: true },
  cliente: {email: String },
  lineItems: [{
    productId: Number,
    nombre: String,
    cantidad: Number,
  }],
  status: { type: String, default: 'Pendiente' },
  createdAt: { type: Date, default: Date.now },
  
},{collection: 'OrdenesPendientes'});

const Order = mongoose.model('Order', orderSchema);

export default Order;