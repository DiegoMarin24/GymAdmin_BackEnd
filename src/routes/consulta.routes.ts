import { Router } from "express";
import { consultarPorDocumento } from "../controllers/consulta.controller";

const router = Router();

// Ruta PUBLICA, sin autenticacion
router.get("/:documento", consultarPorDocumento);

export default router;
