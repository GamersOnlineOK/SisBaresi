import  express from 'express';
import Categoria from '../models/Categorias.js';

const router = express.Router();
// Ruta para agregar una nueva categoría
router.post('/agregar', async (req, res) => {
  const { nombre, descripcion } = req.body;

  try {
    const nuevaCategoria = new Categoria({ nombre, descripcion });
    await nuevaCategoria.save();
    res.status(201).json({ message: 'Categoría agregada exitosamente', categoria: nuevaCategoria });
  } catch (error) {
    res.status(500).json({ message: 'Error al agregar la categoría', error: error.message });
  }
});
// Ruta para obtener todas las categorías
router.get('/', async (req, res) => { 
    try {
        const categorias = await Categoria.find();
        res.status(200).json(categorias);
    } catch (error) {
        res.status(500).json({ message: 'Error al obtener las categorías', error: error.message });
    }
    }   
);
// Ruta para eliminar una categoría por ID
router.delete('/:id', async (req, res) => {
    const { id } = req.params;
    
    try {
        const categoriaEliminada = await Categoria.findByIdAndDelete(id);
        if (!categoriaEliminada) {
        return res.status(404).json({ message: 'Categoría no encontrada' });
        }
        res.status(200).json({ message: 'Categoría eliminada exitosamente', categoria: categoriaEliminada });
    } catch (error) {
        res.status(500).json({ message: 'Error al eliminar la categoría', error: error.message });
    }
    }   
);  
// Ruta para actualizar una categoría por ID
router.put('/:id', async (req, res) => {
    const { id } = req.params;
    const { nombre, descripcion } = req.body;

    try {
        const categoriaActualizada = await Categoria
            .findByIdAndUpdate(id, { nombre, descripcion }, { new: true });
        if (!categoriaActualizada) {
            return res.status(404).json({ message: 'Categoría no encontrada' });
        }
        res.status(200).json({ message: 'Categoría actualizada exitosamente', categoria: categoriaActualizada });
    } catch (error) {
        res.status(500).json({ message: 'Error al actualizar la categoría', error: error.message });
    }
}); 

export default router;

