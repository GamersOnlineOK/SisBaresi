import express from "express";
import { procesarPedido } from "../controlador/controlStock.js";

const router = express.Router();
router.post('/procesar/:pedidoId', procesarPedido);
export default router;