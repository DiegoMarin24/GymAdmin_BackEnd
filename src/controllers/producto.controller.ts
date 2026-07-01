import { Request, Response } from "express";
import { prisma } from "../config/db";
import { asyncHandler } from "../utils/asyncHandler";
import { AppError } from "../utils/AppError";

/** GET /api/productos?search=&categoria=&activo=&page=&limit= */
export const listarProductos = asyncHandler(async (req: Request, res: Response) => {
  const { search, categoria, activo, page = "1", limit = "20" } = req.query as Record<string, string>;

  const pageNum = Math.max(parseInt(page) || 1, 1);
  const limitNum = Math.min(Math.max(parseInt(limit) || 20, 1), 100);

  const where: any = {};
  if (activo !== undefined) where.activo = activo === "true";
  if (categoria) where.categoria = categoria;
  if (search) {
    where.OR = [
      { nombre: { contains: search, mode: "insensitive" } },
      { descripcion: { contains: search, mode: "insensitive" } },
    ];
  }

  const [productos, total] = await Promise.all([
    prisma.producto.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (pageNum - 1) * limitNum,
      take: limitNum,
    }),
    prisma.producto.count({ where }),
  ]);

  res.json({
    success: true,
    data: productos,
    pagination: { page: pageNum, limit: limitNum, total, totalPages: Math.ceil(total / limitNum) },
  });
});

/** GET /api/productos/:id */
export const obtenerProducto = asyncHandler(async (req: Request, res: Response) => {
  const producto = await prisma.producto.findUnique({ where: { id: req.params.id } });
  if (!producto) throw new AppError("Producto no encontrado", 404);
  res.json({ success: true, data: producto });
});

/** POST /api/productos */
export const crearProducto = asyncHandler(async (req: Request, res: Response) => {
  const producto = await prisma.producto.create({ data: req.body });
  res.status(201).json({ success: true, data: producto });
});

/** PUT /api/productos/:id */
export const actualizarProducto = asyncHandler(async (req: Request, res: Response) => {
  const producto = await prisma.producto.update({
    where: { id: req.params.id },
    data: req.body,
  });
  res.json({ success: true, data: producto });
});

/** DELETE /api/productos/:id (eliminacion logica) */
export const eliminarProducto = asyncHandler(async (req: Request, res: Response) => {
  const producto = await prisma.producto.update({
    where: { id: req.params.id },
    data: { activo: false },
  });
  res.json({ success: true, data: producto, message: "Producto desactivado correctamente" });
});

/** DELETE /api/productos/:id/permanente */
export const eliminarProductoPermanente = asyncHandler(async (req: Request, res: Response) => {
  await prisma.producto.delete({ where: { id: req.params.id } });
  res.json({ success: true, message: "Producto eliminado permanentemente" });
});
