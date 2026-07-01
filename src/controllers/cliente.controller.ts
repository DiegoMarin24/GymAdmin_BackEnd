import { Request, Response } from "express";
import { prisma } from "../config/db";
import { asyncHandler } from "../utils/asyncHandler";
import { AppError } from "../utils/AppError";

/** GET /api/clientes?search=&activo=&page=&limit= */
export const listarClientes = asyncHandler(async (req: Request, res: Response) => {
  const { search, activo, page = "1", limit = "20" } = req.query as Record<string, string>;

  const pageNum = Math.max(parseInt(page) || 1, 1);
  const limitNum = Math.min(Math.max(parseInt(limit) || 20, 1), 100);

  const where: any = {};
  if (activo !== undefined) where.activo = activo === "true";
  if (search) {
    where.OR = [
      { nombre: { contains: search, mode: "insensitive" } },
      { apellido: { contains: search, mode: "insensitive" } },
      { documento: { contains: search, mode: "insensitive" } },
      { email: { contains: search, mode: "insensitive" } },
    ];
  }

  const [clientes, total] = await Promise.all([
    prisma.cliente.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (pageNum - 1) * limitNum,
      take: limitNum,
    }),
    prisma.cliente.count({ where }),
  ]);

  res.json({
    success: true,
    data: clientes,
    pagination: { page: pageNum, limit: limitNum, total, totalPages: Math.ceil(total / limitNum) },
  });
});

/** GET /api/clientes/:id */
export const obtenerCliente = asyncHandler(async (req: Request, res: Response) => {
  const cliente = await prisma.cliente.findUnique({
    where: { id: req.params.id },
    include: { membresias: { orderBy: { fechaFin: "desc" }, include: { plan: true } } },
  });
  if (!cliente) throw new AppError("Cliente no encontrado", 404);
  res.json({ success: true, data: cliente });
});

/** POST /api/clientes */
export const crearCliente = asyncHandler(async (req: Request, res: Response) => {
  const cliente = await prisma.cliente.create({ data: req.body });
  res.status(201).json({ success: true, data: cliente });
});

/** PUT /api/clientes/:id */
export const actualizarCliente = asyncHandler(async (req: Request, res: Response) => {
  const cliente = await prisma.cliente.update({
    where: { id: req.params.id },
    data: req.body,
  });
  res.json({ success: true, data: cliente });
});

/** DELETE /api/clientes/:id (eliminacion logica, marca activo=false) */
export const eliminarCliente = asyncHandler(async (req: Request, res: Response) => {
  const cliente = await prisma.cliente.update({
    where: { id: req.params.id },
    data: { activo: false },
  });
  res.json({ success: true, data: cliente, message: "Cliente desactivado correctamente" });
});

/** DELETE /api/clientes/:id/permanente (eliminacion fisica de la BD) */
export const eliminarClientePermanente = asyncHandler(async (req: Request, res: Response) => {
  await prisma.cliente.delete({ where: { id: req.params.id } });
  res.json({ success: true, message: "Cliente eliminado permanentemente" });
});
