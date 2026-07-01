import { Router } from "express";
import {
  listarClientes,
  obtenerCliente,
  crearCliente,
  actualizarCliente,
  eliminarCliente,
  eliminarClientePermanente,
} from "../controllers/cliente.controller";
import { requireAuth } from "../middleware/auth.middleware";
import { validateBody } from "../middleware/validate.middleware";
import { crearClienteSchema, actualizarClienteSchema } from "../schemas/cliente.schema";

const router = Router();

router.use(requireAuth); // todo el CRUD de clientes requiere sesion de admin

router.get("/", listarClientes);
router.get("/:id", obtenerCliente);
router.post("/", validateBody(crearClienteSchema), crearCliente);
router.put("/:id", validateBody(actualizarClienteSchema), actualizarCliente);
router.delete("/:id", eliminarCliente);
router.delete("/:id/permanente", eliminarClientePermanente);

export default router;
