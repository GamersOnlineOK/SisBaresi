import model from 'mongoose';
import express from 'express';
import Client from '../models/Clientes.js';
import WooCommerce from '../config/woocommerce.js';

const router = express.Router();
// Crear o actualizar un cliente
router.post('/', async (req, res) => {
  try {
    const { 
        nombre,
        apellido, 
        empresa, 
        email, 
        telefono, 
        localidad, 
        direccion,
        estado
     } = req.body;

    // Validación básica
    if (!nombre) {
      return res.status(400).json({ 
        error: 'El campo "nombre" es obligatorio.' 
      });
    }
    // Buscar si ya existe (para actualizar en lugar de crear)
    const existingClient = await Client.findOne({nombre})

    let client;
    if (existingClient) {
      // Actualizar existente
      client = await Client.findOneAndUpdate(
        { 
        nombre },
        req.body,
        { new: true, runValidators: true }
      );
      console.log(existingClient);
      console.log(req.body);
    } else {
      // Crear nuevo
      client = new Client(req.body);
      await client.save();
    }

    res.status(201).json({
      success: true,
      message: existingClient ? 'Cliente actualizado' : 'Cliente creado',
      data: client
    });

  } catch (error) {
    console.error('Error al guardar cliente:', error);
    res.status(500).json({
      success: false,
      error: error.name === 'ValidationError' ? error.message : 'Error en el servidor'
    });
  }
}   
);
// Obtener todos los clientes
router.get('/', async (req, res) => {
  try { 
    const clients = await Client.find();
    res.json({
      success: true,
      data: clients
    });
  } catch (error) {
    console.error('Error al obtener clientes:', error);
    res.status(500).json({
      success: false,
      error: 'Error al obtener los clientes'
    });
  }
}); 
// Obtener un cliente por ID
router.get('/:id', async (req, res) => {
  try {
    const client = await Client.findById(req.params.id);
    if (!client) {
      return res.status(404).json({ error: 'Cliente no encontrado' });
    }
    res.json({
      success: true,
      data: client
    });
  } catch (error) {
    console.error('Error al obtener cliente:', error);
    res.status(500).json({
      success: false,
      error: 'Error al obtener el cliente'
    });
  }
});
router.get('/woocomerce/customers', async (req, res) =>{

  WooCommerce.get("customers")
  .then((response) => {

    res.json(response.data)
  }
  )
    
  .catch((error) => {
    console.log(error.response);
  });
})

export default router;