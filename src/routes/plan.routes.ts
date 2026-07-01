import { Router } from "express";
import {
  listarPlanes,
  obtenerPlan,
  crearPlan,
  actualizarPlan,
  eliminarPlan,
} from "../controllers/plan.controller";
import { requireAuth } from "../middleware/auth.middleware";
import { validateBody } from "../middleware/validate.middleware";
import { crearPlanSchema, actualizarPlanSchema } from "../schemas/plan.schema";

const router = Router();

// Listar planes activos puede ser publico (util para mostrar precios en landing),
// el resto del CRUD requiere sesion de admin.
router.get("/", listarPlanes);
router.get("/:id", obtenerPlan);

router.use(requireAuth);
router.post("/", validateBody(crearPlanSchema), crearPlan);
router.put("/:id", validateBody(actualizarPlanSchema), actualizarPlan);
router.delete("/:id", eliminarPlan);

export default router;
