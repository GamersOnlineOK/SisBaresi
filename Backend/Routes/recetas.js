import express from 'express';
import Receta from '../models/Receta.js';
const router = express.Router();
router.post('/', async (req, res) => {
  const { idProducto, receta } = req.body; 

  try { 
    // Verificar si el ingrediente ya existe en la receta
    const existeIngrediente = await Receta.findOne({
      idProducto,
      "receta.ingredientes": receta.ingredientes
    });

    let result;
    
    if (existeIngrediente) {
      // Actualizar cantidad del ingrediente existente
      result = await Receta.findOneAndUpdate(
        { 
          idProducto, 
          "receta.ingredientes": receta.ingredientes 
        },
        { 
          $set: { "receta.$.cantidad": receta.cantidad } 
        },
        { new: true }
      );
    } else {
      // Agregar nuevo ingrediente o crear receta si no existe
      result = await Receta.findOneAndUpdate(
        { idProducto },
        { 
          $push: { receta: receta } 
        },
        { 
          new: true, 
          upsert: true,
          runValidators: true 
        }
      );
    }

    const message = existeIngrediente 
      ? 'Ingrediente actualizado en receta' 
      : (result.receta.length === 1 ? 'Receta creada con primer ingrediente' : 'Ingrediente agregado a receta');
    
    const statusCode = existeIngrediente ? 200 : 201;
    
    res.status(statusCode).json({
      success: true,
      message: message,
      data: result
    });
    
  } catch (error) {
    console.error('Error al procesar receta:', error);
    res.status(500).json({
      success: false,
      error: error.name === 'ValidationError' ? error.message : 'Error en el servidor'
    });
  }
});
router.get('/:idProducto', async (req, res) => {
  try {
    const { idProducto } = req.params;
    const recetas = await Receta.find({ idProducto }).populate('receta.ingredientes');
    res.status(200).json({
      success: true,
      data: recetas
    });
  } catch (error) {
    console.error('Error al obtener recetas:', error);
    res.status(500).json({
      success: false,
      error: 'Error en el servidor'
    });
  }
});
router.put('/:id', async (req, res) => {
  try {
    const { idProducto } = req.params;
    const { receta } = req.body;

    const updatedReceta = await Receta.findOneAndUpdate(
      idProducto,
      { receta },
      { new: true, runValidators: true }
    );

    if (!updatedReceta) {
      return res.status(404).json({ success: false, error: 'Receta no encontrada' });
    }

    res.status(200).json({
      success: true,
      message: 'Receta actualizada',
      data: updatedReceta
    });
  } catch (error) {
    console.error('Error al actualizar receta:', error);
    res.status(500).json({
      success: false,
      error: error.name === 'ValidationError' ? error.message : 'Error en el servidor'
    });
  }
});
export default router;