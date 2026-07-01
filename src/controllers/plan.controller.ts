import { Request, Response } from "express";
import { prisma } from "../config/db";
import { asyncHandler } from "../utils/asyncHandler";
import { AppError } from "../utils/AppError";

/** GET /api/planes */
export const listarPlanes = asyncHandler(async (req: Request, res: Response) => {
  const { activo } = req.query as Record<string, string>;
  const where: any = {};
  if (activo !== undefined) where.activo = activo === "true";

  const planes = await prisma.plan.findMany({ where, orderBy: { precio: "asc" } });
  res.json({ success: true, data: planes });
});

/** GET /api/planes/:id */
export const obtenerPlan = asyncHandler(async (req: Request, res: Response) => {
  const plan = await prisma.plan.findUnique({ where: { id: req.params.id } });
  if (!plan) throw new AppError("Plan no encontrado", 404);
  res.json({ success: true, data: plan });
});

/** POST /api/planes */
export const crearPlan = asyncHandler(async (req: Request, res: Response) => {
  const plan = await prisma.plan.create({ data: req.body });
  res.status(201).json({ success: true, data: plan });
});

/** PUT /api/planes/:id */
export const actualizarPlan = asyncHandler(async (req: Request, res: Response) => {
  const plan = await prisma.plan.update({ where: { id: req.params.id }, data: req.body });
  res.json({ success: true, data: plan });
});

/** DELETE /api/planes/:id (eliminacion logica) */
export const eliminarPlan = asyncHandler(async (req: Request, res: Response) => {
  const plan = await prisma.plan.update({
    where: { id: req.params.id },
    data: { activo: false },
  });
  res.json({ success: true, data: plan, message: "Plan desactivado correctamente" });
});
