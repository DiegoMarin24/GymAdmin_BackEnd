import { Router } from "express";
import {
  listarMembresias,
  obtenerMembresia,
  crearMembresia,
  actualizarMembresia,
  cancelarMembresia,
} from "../controllers/membresia.controller";
import { requireAuth } from "../middleware/auth.middleware";
import { validateBody } from "../middleware/validate.middleware";
import { crearMembresiaSchema, actualizarMembresiaSchema } from "../schemas/membresia.schema";

const router = Router();

router.use(requireAuth);

router.get("/", listarMembresias);
router.get("/:id", obtenerMembresia);
router.post("/", validateBody(crearMembresiaSchema), crearMembresia);
router.put("/:id", validateBody(actualizarMembresiaSchema), actualizarMembresia);
router.delete("/:id", cancelarMembresia);

export default router;
