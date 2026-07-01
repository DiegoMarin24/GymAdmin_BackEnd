import { Router } from "express";
import { login, me } from "../controllers/auth.controller";
import { validateBody } from "../middleware/validate.middleware";
import { loginSchema } from "../schemas/auth.schema";
import { requireAuth } from "../middleware/auth.middleware";

const router = Router();

router.post("/login", validateBody(loginSchema), login);
router.get("/me", requireAuth, me);

export default router;
