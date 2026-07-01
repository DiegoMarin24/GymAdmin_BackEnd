import { Router } from "express";
import {
  listarProductos,
  obtenerProducto,
  crearProducto,
  actualizarProducto,
  eliminarProducto,
  eliminarProductoPermanente,
} from "../controllers/producto.controller";
import { requireAuth } from "../middleware/auth.middleware";
import { validateBody } from "../middleware/validate.middleware";
import { crearProductoSchema, actualizarProductoSchema } from "../schemas/producto.schema";

const router = Router();

router.use(requireAuth); // CRUD de productos requiere sesion de admin

router.get("/", listarProductos);
router.get("/:id", obtenerProducto);
router.post("/", validateBody(crearProductoSchema), crearProducto);
router.put("/:id", validateBody(actualizarProductoSchema), actualizarProducto);
router.delete("/:id", eliminarProducto);
router.delete("/:id/permanente", eliminarProductoPermanente);

export default router;
