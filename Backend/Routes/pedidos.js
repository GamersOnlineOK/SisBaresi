// routes/orders.js
import express from 'express';
import mongoose from 'mongoose';
import WooCommerce from '../config/woocommerce.js';
import Order from '../models/pedidos.js';
// esta linea hay que corregirla
import componerPedido from '../utilitis/pedidos.componer.js';
const router = express.Router();
// me trae los pedidos de woocommerce y los guarda en la base de datos
router.get('/incoming', async (req, res) => {
  // Verificar si hay conexión a MongoDB
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({ 
      error: 'La base de datos no está conectada',
      solution: 'Por favor, revisa la conexión a MongoDB.' 
    });
  }

  try {
    const { data: orders } = await WooCommerce.get('orders', {
      per_page: 30, // Reducir temporalmente para pruebas
      _fields: ['id', 'billing', 'line_items', 'date_created'].join(','),
      status: 'on-hold', // Filtrar por pedidos en espera
      //page: 1,
    });

    // Procesar en lotes pequeños para evitar saturación
    const batchSize = 30;
    const savedOrders = [];

    for (let i = 0; i < orders.length; i += batchSize) {
      const batch = orders.slice(i, i + batchSize);
      const batchResults = await Promise.all(
        batch.map(async (order) => {
          try {
            const orderData = {
              woocommerceId: order.id,
              cliente:order.billing.email,
              lineItems: order.line_items.map(item => ({
                productId: item.product_id,
                nombre: item.name,
                cantidad: item.quantity,
                price: parseFloat(item.price),
              })),
              createdAt: order.date_created ? new Date(order.date_created) : new Date(),
            };

            // Guardar con timeout explícito
            const savedOrder = await Order.findOneAndUpdate(
              { woocommerceId: order.id },
              orderData,
              { 
                upsert: true,
                new: true,
                maxTimeMS: 10000, // 10 segundos por operación
              }
            );

            return savedOrder;
          } catch (error) {
            console.error(`Error al procesar el pedido ${order.id}:`, error);
            return null;
          }
        })
      );

      savedOrders.push(...batchResults.filter(Boolean));
    }

    res.json({
      success: true,
      message: `${savedOrders.length} pedidos guardados correctamente.`,
      orders: savedOrders,
    });
  } catch (error) {
    console.error('Error en el endpoint /pedidos/incoming:', error);
    res.status(500).json({
      error: 'Error al procesar los pedidos',
      details: process.env.NODE_ENV === 'development' ? error.message : null,
    });
  }
});
// me trae los pedidos de la base de datos con paginación
router.get('/', async (req, res) => {
  try {
    // Opciones de paginación (query parameters opcionales)
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    // Buscar pedidos en MongoDB con paginación
    const orders = await Order.find()
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 }); // Ordenar por fecha descendente

    // Contar el total de pedidos para la paginación
    const totalOrders = await Order.countDocuments();

    res.json({
      success: true,
      data: orders,
      pagination: {
        total: totalOrders,
        page,
        limit,
        totalPages: Math.ceil(totalOrders / limit)
      }
    });
  } catch (error) {
    console.error('Error al obtener pedidos:', error);
    res.status(500).json({
      success: false,
      error: 'Error al obtener los pedidos'
    });
  }
});
// me trae los pedidos de woocommerce
router.get('/woocommerce', async (req, res) => {
  try {
    const { data } = await WooCommerce.get('orders', {
      per_page: 20,
      page: 1
    });
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});
// modificar el estado de un pedido en WooCommerce
router.put('/woocommerce/:id/:status', async (req, res) => {
  const { id, status } = req.params;
    console.log(id, status);
    
  try {
    // Actualizar el estado del pedido a "completed"
    const response = await WooCommerce.put(`orders/${id}`, {status:status});
    res.json({
      success: true,
      message: `Pedido ${id} actualizado a estado ${status}`,
    });
  } catch (error) {
    console.error('Error al completar el pedido:', error);
    res.status(500).json({ error: error.message });
  }
});
router.get('/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const pedido = await Order.findById(id);
    console.log(id);
    
    if (!pedido) {
      return res.status(404).json({ error: 'Pedido no encontrado' });
    }   
    res.json(pedido);
  } catch (error) {
    console.error('Error al obtener el pedido:', error);
    res.status(500).json({ error: 'Error al obtener el pedido' });
  }
}
);
router.post('/', async (req, res) => {
  const { client, lineItems } = req.body;
  try {
    const newOrder = new Order({ client, lineItems });
    await newOrder.save();
    res.status(201).json({
      success: true,
      message: 'Pedido creado',
      data: newOrder
    });
  } catch (error) {
    console.error('Error al crear pedido:', error);
    res.status(500).json({
      success: false,
      error: error.name === 'ValidationError' ? error.message : 'Error en el servidor'
    });
  }
});

export default router;