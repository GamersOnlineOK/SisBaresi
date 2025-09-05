import express from 'express';
import MateriaPrima from "../models/materiaprima.js";
const router = express.Router();
router.post('/', async (req, res) => {
  try {
    const { 
      nombre,
      SKU,
      precio,
      precioVenta,
      imagen,
      stock = 0, // Valor por defecto
      unidad,
      proveedor ,
      categoria   // Aseguramos que categoria sea un string
     } = req.body;

     const unities = ['kilogramos', 'litros'];
     const nomalizedUnidad = unidad.toLowerCase();
     const convertedUnidad = unities.includes(nomalizedUnidad)
     let newPrecio = parseFloat(precio);
      if(convertedUnidad){
        newPrecio = newPrecio / 1000;
        console.log(newPrecio);
        
      }
      req.body.precio = newPrecio;


    // Buscar si ya existe (para actualizar en lugar de crear)
    const existingMaterial = await MateriaPrima.findOne({ SKU });

    let material;
    if (existingMaterial) {
      // Actualizar existente
      material = await MateriaPrima.findOneAndUpdate(
        {SKU },
        req.body,
        { new: true, runValidators: true }
      );
    } else {
      // Crear nuevo
      material = new MateriaPrima(req.body);
      await material.save();
    }

    res.status(201).json({
      success: true,
      message: existingMaterial ? 'Materia prima actualizada' : 'Materia prima creada',
      data: material
    });

  } catch (error) {
    console.error('Error al guardar materia prima:', error);
    res.status(500).json({
      success: false,
      error: error.name === 'ValidationError' ? error.message : 'Error en el servidor'
    });
  }
});
router.get('/', async (req, res) => {
  try {
    const materiales = await MateriaPrima.find();
    res.status(200).json({
      success: true,
      data: materiales
    });
  } catch (error) {
    console.error('Error al obtener materias primas:', error);
    res.status(500).json({
      success: false,
      error: 'Error en el servidor'
    });
  }
});

export default router;