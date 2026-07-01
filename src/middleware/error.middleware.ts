import { Request, Response, NextFunction } from "express";
import { Prisma } from "@prisma/client";
import { AppError } from "../utils/AppError";

export function notFoundHandler(req: Request, res: Response) {
  res.status(404).json({
    success: false,
    message: `Ruta no encontrada: ${req.method} ${req.originalUrl}`,
  });
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function errorHandler(err: unknown, req: Request, res: Response, _next: NextFunction) {
  // Errores controlados de la aplicacion
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      success: false,
      message: err.message,
      details: err.details,
    });
  }

  // Errores conocidos de Prisma
  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === "P2002") {
      const campo = (err.meta?.target as string[])?.join(", ") || "campo";
      return res.status(409).json({
        success: false,
        message: `Ya existe un registro con ese valor en: ${campo}`,
      });
    }
    if (err.code === "P2025") {
      return res.status(404).json({
        success: false,
        message: "Registro no encontrado",
      });
    }
    if (err.code === "P2003") {
      return res.status(409).json({
        success: false,
        message: "No se puede completar la operacion por una referencia relacionada (foreign key)",
      });
    }
  }

  console.error("Error no controlado:", err);
  const message = err instanceof Error ? err.message : "Error interno del servidor";
  return res.status(500).json({
    success: false,
    message: process.env.NODE_ENV === "production" ? "Error interno del servidor" : message,
  });
}
