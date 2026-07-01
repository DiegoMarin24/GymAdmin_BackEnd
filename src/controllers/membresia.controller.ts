import { Request, Response } from "express";
import { prisma } from "../config/db";
import { asyncHandler } from "../utils/asyncHandler";
import { AppError } from "../utils/AppError";
import { CrearMembresiaInput } from "../schemas/membresia.schema";

/** GET /api/membresias?clienteId=&estado=&page=&limit= */
export const listarMembresias = asyncHandler(async (req: Request, res: Response) => {
  const { clienteId, estado, page = "1", limit = "20" } = req.query as Record<string, string>;

  const pageNum = Math.max(parseInt(page) || 1, 1);
  const limitNum = Math.min(Math.max(parseInt(limit) || 20, 1), 100);

  const where: any = {};
  if (clienteId) where.clienteId = clienteId;
  if (estado) where.estado = estado;

  const [membresias, total] = await Promise.all([
    prisma.membresia.findMany({
      where,
      orderBy: { fechaFin: "desc" },
      skip: (pageNum - 1) * limitNum,
      take: limitNum,
      include: {
        cliente: { select: { id: true, nombre: true, apellido: true, documento: true } },
        plan: { select: { id: true, nombre: true, duracionDias: true } },
      },
    }),
    prisma.membresia.count({ where }),
  ]);

  res.json({
    success: true,
    data: membresias,
    pagination: { page: pageNum, limit: limitNum, total, totalPages: Math.ceil(total / limitNum) },
  });
});

/** GET /api/membresias/:id */
export const obtenerMembresia = asyncHandler(async (req: Request, res: Response) => {
  const membresia = await prisma.membresia.findUnique({
    where: { id: req.params.id },
    include: { cliente: true, plan: true },
  });
  if (!membresia) throw new AppError("Membresia no encontrada", 404);
  res.json({ success: true, data: membresia });
});

/**
 * POST /api/membresias
 * Crea una nueva membresia (renovacion o inscripcion) para un cliente.
 * La fechaFin se calcula automaticamente segun la duracion del plan,
 * y el precioPagado toma el precio actual del plan por defecto.
 */
export const crearMembresia = asyncHandler(async (req: Request, res: Response) => {
  const { clienteId, planId, fechaInicio, metodoPago, observaciones } = req.body as CrearMembresiaInput;

  const [cliente, plan] = await Promise.all([
    prisma.cliente.findUnique({ where: { id: clienteId } }),
    prisma.plan.findUnique({ where: { id: planId } }),
  ]);

  if (!cliente) throw new AppError("Cliente no encontrado", 404);
  if (!plan) throw new AppError("Plan no encontrado", 404);
  if (!plan.activo) throw new AppError("El plan seleccionado no esta activo", 400);

  const inicio = fechaInicio ? new Date(fechaInicio) : new Date();
  const fin = new Date(inicio);
  fin.setDate(fin.getDate() + plan.duracionDias);

  const membresia = await prisma.membresia.create({
    data: {
      clienteId,
      planId,
      fechaInicio: inicio,
      fechaFin: fin,
      precioPagado: plan.precio,
      metodoPago,
      observaciones,
      estado: "ACTIVA",
    },
    include: { cliente: true, plan: true },
  });

  res.status(201).json({ success: true, data: membresia });
});

/** PUT /api/membresias/:id */
export const actualizarMembresia = asyncHandler(async (req: Request, res: Response) => {
  const membresia = await prisma.membresia.update({
    where: { id: req.params.id },
    data: req.body,
    include: { cliente: true, plan: true },
  });
  res.json({ success: true, data: membresia });
});

/** DELETE /api/membresias/:id — cancela la membresia (no la borra) */
export const cancelarMembresia = asyncHandler(async (req: Request, res: Response) => {
  const membresia = await prisma.membresia.update({
    where: { id: req.params.id },
    data: { estado: "CANCELADA" },
  });
  res.json({ success: true, data: membresia, message: "Membresia cancelada correctamente" });
});
