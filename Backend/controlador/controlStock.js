import Orders from '../models/pedidos.js';
import Receta from '../models/Receta.js';
import MateriaPrima from '../models/materiaprima.js';
import mongoose from 'mongoose';
import ActualizaEstadoWoo from './ActualizaEstadoWoo.js';
const procesarPedido = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();
  
  try {
    const { pedidoId } = req.params;
    
    // Buscar el pedido
    // const Order = await Orders.findById(pedidoId).session(session);
    const Order = await Orders.findOne({ woocommerceId: pedidoId }).session(session);
    if (!Order) {
      await session.abortTransaction();
      session.endSession();
      return res.status(404).json({ error: 'Pedido no encontrado' });
    }
    
    // Verificar si ya fue procesado
    if (Order.status !== 'Pendiente') {
      console.log(Order.estado);
      console.log(Order);
      
      
      await session.abortTransaction();
      session.endSession();
      return res.status(400).json({ error: 'El pedido ya ha sido procesado' });
    }
    
    const resultados = [];
    
    // Procesar cada item del pedido
    for (const item of Order.lineItems) {
      // Buscar la receta del producto
      const receta = await Receta.findOne({ idProducto: item.productId.toString() }).session(session);
      if (!receta) {
        throw new Error(`Receta no encontrada para el producto ID: ${item.productId}`);
      }
      
      // Procesar cada ingrediente de la receta
      console.log(receta);
      
      for (const ingrediente of receta.receta) {
        // Buscar la materia prima
        const materiaPrima = await MateriaPrima.findById(ingrediente.ingredientes).session(session);
        if (!materiaPrima) {
          throw new Error(`Materia prima no encontrada: ${ingrediente.ingredientes}`);
        }
        
        // Calcular cantidad a descontar (convertir gramos a la unidad de stock)
        // Ver de eliminar estas lineas de codigo ya que los  productos se convierten a gramos en la carga
        let cantidadDescontar;
        if (materiaPrima.unidad === 'kilogramos') {
          // Si la receta está en gramos y el stock en kg, convertir
          cantidadDescontar = (ingrediente.cantidad * item.cantidad);
        } else {
          // Si están en la misma unidad
          cantidadDescontar = ingrediente.cantidad * item.cantidad;
        }
        
        // Verificar stock suficiente
        // ANALIZAR: Se puede trabajar con stock negativo ?
        if (materiaPrima.stock < cantidadDescontar) {
          throw new Error(`Stock insuficiente de ${materiaPrima.nombre}. Necesario: ${cantidadDescontar} ${materiaPrima.unidad}, Disponible: ${materiaPrima.stock} ${materiaPrima.unidad}`);
        }
        
        // Descontar del stock
        materiaPrima.stock -= cantidadDescontar;
        materiaPrima.venta += cantidadDescontar;
        await materiaPrima.save({ session });
        
        resultados.push({
          ingrediente: materiaPrima.nombre,
          cantidadUtilizada: cantidadDescontar,
          stockRestante: materiaPrima.stock,
          unidad: materiaPrima.unidad
        });
      }
    }
    
    // Actualizar estado del pedido en base de datos
    Order.status = 'procesado';
    Order.fechaProcesado = new Date();
    await Order.save({ session });
    
    // Confirmar la transacción
    await session.commitTransaction();
    session.endSession();

    // Actualizar estado del pedido en Woocomerce
    const completado = 'completed';
    ActualizaEstadoWoo(pedidoId, completado)
    
    res.json({
      success: true,
      message: 'Pedido procesado exitosamente',
      pedido: Order,
      detalles: resultados
    });
    
  } catch (error) {
    // Abortar la transacción en caso de error
    await session.abortTransaction();
    session.endSession();
    
    console.error('Error al procesar pedido:', error);
    res.status(500).json({ 
      error: 'Error al procesar el pedido',
      message: error.message 
    });
  }
};

const crearPedido = async (req, res) => {
  try {
    const { lineItems } = req.body;
    
    const pedido = new Pedido({
      lineItems,
      estado: 'pendiente'
    });
    
    await pedido.save();
    
    res.status(201).json({
      success: true,
      message: 'Pedido creado exitosamente',
      pedido
    });
    
  } catch (error) {
    console.error('Error al crear pedido:', error);
    res.status(500).json({ 
      error: 'Error al crear el pedido',
      message: error.message 
    });
  }
};

const obtenerPedidos = async (req, res) => {
  try {
    const pedidos = await Pedido.find().sort({ createdAt: -1 });
    
    res.json({
      success: true,
      pedidos
    });
    
  } catch (error) {
    console.error('Error al obtener pedidos:', error);
    res.status(500).json({ 
      error: 'Error al obtener pedidos',
      message: error.message 
    });
  }
};

export  { procesarPedido, crearPedido, obtenerPedidos };