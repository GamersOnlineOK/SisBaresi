import EServer from 'express';
import dotenv from 'dotenv';
import pedidosRoutes from './Routes/pedidos.js';
import productos from './Routes/productos.js';
import Cliente from './Routes/Clientes.js';
import MateriaPrima from './Routes/materiaprima.js';
import Categoria from './Routes/categorias.js';
import connectDB from './config/db.js';
import cors from 'cors';
import Recetas from './Routes/recetas.js';
import control from './Routes/ControldeStock.js';
const corsOptions = {
  origin: '*', // Permitir todas las solicitudes de origen
  methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
  preflightContinue: false,
  optionsSuccessStatus: 204 // Para navegadores antiguos
};

dotenv.config();
const app = EServer();
// FRONTEND
// import {fileURLToPath} from 'url';
// import {dirname, join} from 'path';
// const __filename = fileURLToPath(import.meta.url);
// const __dirname = dirname(__filename);
// app.use(EServer.static(join(__dirname, './../Frontend/gestion/build')));
// app.get('*', (req, res) => {
//   res.sendFile(join(__dirname, './../Frontend/gestion/build', 'index.html')); 
// });

// FIN FRONTEND
const PORT= process.env.PORT || 3000;
app.use(cors(corsOptions));
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept');
  next();
});
app.use(EServer.json());
app.use(EServer.urlencoded({ extended: true })); 
app.use('/pedidos', pedidosRoutes);
app.use('/productos', productos);
app.use('/clientes', Cliente);
app.use('/materiaprima', MateriaPrima);
app.use('/categorias', Categoria);
app.use('/recetas', Recetas);
app.use('/stock', control)
connectDB().then(() => {
  console.log('Connected to MongoDB');
  app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`); }
);
}).catch((error) => {
  console.error('MongoDB connection error:', error);
  process.exit(1);
}); 
