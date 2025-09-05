// routes/products.js
import express from 'express';
import WooCommerce from '../config/woocommerce.js';
import Product from '../models/productos.js';
import Receta from '../models/Receta.js';

const router = express.Router();
// Ruta para sincronizar productos desde WooCommerce
router.get('/sync', async (req, res) => {
  try {
    let allProducts = [];
    let page = 1;
    let morePagesAvailable = true;

    // Recuperar todos los productos paginados desde WooCommerce
    while (morePagesAvailable) {
      const { data: products } = await WooCommerce.get('products', {
        per_page: 100, // Máximo permitido por WooCommerce
        page: page,
        status: 'publish', // Solo productos publicados
        _fields: [
          'id', 'name', 'description', 'price', 'regular_price', 
          'sale_price', 'stock_quantity', 'categories','status'
        ].join(',')
      });

      if (products.length > 0) {
        allProducts = allProducts.concat(products);
        page++;
      } else {
        morePagesAvailable = false;
      }
    }

    // Procesar en lotes para evitar sobrecargar la DB
    const batchSize = 50;
    const savedProducts = [];

    for (let i = 0; i < allProducts.length; i += batchSize) {
      const batch = allProducts.slice(i, i + batchSize);
      
      const batchResults = await Promise.all(
        batch.map(async (product) => {
          try {
            const productData = {
              // woocommerceId: product.id,
              name: product.name,
              description: product.description,
              price: parseFloat(product.price),
              regular_price: product.regular_price ? parseFloat(product.regular_price) : null,
              stock: 100, // Valor por defecto, ajustar según sea necesario
              categories: product.categories[0].name || 'Sin categoría',
              status: product.status
            };

            const savedProduct = await Product.findOneAndUpdate(
              { woocommerceId: product.id },
              productData,
              { upsert: true, new: true }
            );

            return savedProduct;
          } catch (error) {
            console.error(`Error al procesar el producto ${product.id}:`, error);
            return null;
          }
        })
      );

      savedProducts.push(...batchResults.filter(Boolean));
    }

    res.json({
      success: true,
      message: `${savedProducts.length} productos sincronizados correctamente`,
      totalProducts: allProducts.length,
      savedProducts: savedProducts.length
    });

  } catch (error) {
    console.error('Error en la sincronización de productos:', error);
    res.status(500).json({
      success: false,
      error: 'Error al sincronizar productos',
      details: error.message
    });
  }
});
router.get('/', async (req, res) => {
  try {
    const { page = 1, limit = 10, search } = req.query;
    const skip = (page - 1) * limit;
    
    let query = {};
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    const products = await Product.find(query)
      .skip(skip)
      .limit(parseInt(limit))
      .sort({ createdAt: -1 });

    const totalProducts = await Product.countDocuments(query);

    res.json({
      success: true,
      data: products,
      pagination: {
        total: totalProducts,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(totalProducts / limit)
      }
    });
  } catch (error) {
    res.status(500).json({ error: 'Error al obtener productos' });
  }
});
router.post('/agregar', async (req, res) => {
  try {
    const { name, categories, price, stock,unidad, receta, woocommerceId, tipo } = req.body;
    const image = req.file ? req.file.path : null;

    const newProduct = new Product({
      woocommerceId: woocommerceId ? woocommerceId : Math.floor(Math.random() * 10000), // Asignar null o manejar según sea necesario
      name,
      categories,
      price: parseFloat(price),
      stock: parseInt(stock),
      unidad: unidad || 'kg', // Asignar 'kg' por defecto si no se proporciona
      receta: receta ? JSON.parse(receta) : [],
      image,
      tipo: tipo || 'Elaborado' // Asignar 'Elaborado' por defecto si no se proporciona
    });

    await newProduct.save();
    res.status(201).json({ success: true, message: 'Producto agregado correctamente', producto:newProduct });
  } catch (error) {
    console.error('Error al agregar producto:', error);
    res.status(500).json({ success: false, error: 'Error al agregar producto' });
  }
});
router.get('/findbyId/:id', async (req, res) => {
  try {
    const product = await Product.findOne({ woocommerceId: req.params.id });

    if (!product) {
      return res.status(404).json({ success: false, error: 'Producto no encontrado' });
    }
    res.json({ success: true, data: product });
  } catch (error) {
    console.error('Error al obtener el producto:', error);
    res.status(500).json({ success: false, error: 'Error al obtener el producto' });
  }
});
router.get('/materias-primas', async (req, res) => {
  try {
    const materiasPrimas = await Product.find({ tipo: 'Materia Prima' });
    res.json({ success: true, data: materiasPrimas });
  } catch (error) {
    console.error('Error al obtener materias primas:', error);
    res.status(500).json({ success: false, error: 'Error al obtener materias primas' });
  }
});
router.post('/recetas/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { ingredient, quantity, unidad } = req.body;

    const Receta = await Receta.findOneAndUpdate({idProducto: id});
    if (!Receta) {
      const newReceta = new Receta({
        idProducto: id,
        ingredientes: [{ nombre: ingredient, cantidad: quantity, unidad }]
      }); 
      await newReceta.save();
      return res.status(404).json({ success: true, error: 'Receta Creada Correctamente' });
    }

    Receta.ingredientes.push({ nombre: ingredient, cantidad: quantity, unidad });
    await Receta.save();

    res.json({ success: true, message: 'Receta agregada correctamente', data: Receta });
  } catch (error) {
    console.error('Error al agregar receta:', error);
    res.status(500).json({ success: false, error: 'Error al agregar receta' });
  }
});

export default router  ;