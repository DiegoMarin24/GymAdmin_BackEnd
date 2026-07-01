import { Router } from "express";
import authRoutes from "./auth.routes";
import consultaRoutes from "./consulta.routes";
import clienteRoutes from "./cliente.routes";
import planRoutes from "./plan.routes";
import membresiaRoutes from "./membresia.routes";
import productoRoutes from "./producto.routes";

const router = Router();

router.use("/auth", authRoutes);
router.use("/consulta", consultaRoutes); // publico: GET /api/consulta/:documento
router.use("/clientes", clienteRoutes); // protegido
router.use("/planes", planRoutes); // GET publico, resto protegido
router.use("/membresias", membresiaRoutes); // protegido
router.use("/productos", productoRoutes); // protegido

export default router;
