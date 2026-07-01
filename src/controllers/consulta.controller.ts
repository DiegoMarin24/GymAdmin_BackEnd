import { Request, Response } from "express";
import { prisma } from "../config/db";
import { asyncHandler } from "../utils/asyncHandler";
import { AppError } from "../utils/AppError";
import { diasHabilesRestantes, diasCalendarioRestantes } from "../utils/businessDays";

/**
 * GET /api/consulta/:documento
 * Endpoint PUBLICO (sin autenticacion). Permite a cualquier usuario del
 * gimnasio consultar el estado de su membresia y los dias habiles
 * restantes solo ingresando su numero de documento.
 */
export const consultarPorDocumento = asyncHandler(async (req: Request, res: Response) => {
  const { documento } = req.params;

  if (!documento || documento.trim().length < 3) {
    throw new AppError("Debes ingresar un numero de documento valido", 400);
  }

  const cliente = await prisma.cliente.findUnique({
    where: { documento: documento.trim() },
    include: {
      membresias: {
        orderBy: { fechaFin: "desc" },
        take: 1,
        include: { plan: true },
      },
    },
  });

  if (!cliente) {
    throw new AppError("No se encontro ningun cliente con ese numero de documento", 404);
  }

  const ultimaMembresia = cliente.membresias[0];

  if (!ultimaMembresia) {
    return res.json({
      success: true,
      data: {
        cliente: {
          nombre: cliente.nombre,
          apellido: cliente.apellido,
          documento: cliente.documento,
        },
        tieneMembresia: false,
        mensaje: "Este cliente aun no tiene ninguna membresia registrada.",
      },
    });
  }

  const hoy = new Date();
  hoy.setHours(0, 0, 0, 0);
  const fechaFin = new Date(ultimaMembresia.fechaFin);

  const vencida = ultimaMembresia.estado === "CANCELADA" || fechaFin < hoy;
  const diasHabiles = diasHabilesRestantes(fechaFin);
  const diasCalendario = diasCalendarioRestantes(fechaFin);

  res.json({
    success: true,
    data: {
      cliente: {
        nombre: cliente.nombre,
        apellido: cliente.apellido,
        documento: cliente.documento,
      },
      tieneMembresia: true,
      plan: {
        nombre: ultimaMembresia.plan.nombre,
        duracionDias: ultimaMembresia.plan.duracionDias,
      },
      estado: vencida ? "VENCIDA" : "ACTIVA",
      fechaInicio: ultimaMembresia.fechaInicio,
      fechaFin: ultimaMembresia.fechaFin,
      diasHabilesRestantes: vencida ? 0 : diasHabiles,
      diasCalendarioRestantes: vencida ? diasCalendario : diasCalendario,
    },
  });
});
