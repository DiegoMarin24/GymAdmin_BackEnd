import { Request, Response, NextFunction } from "express";
import { ZodSchema } from "zod";
import { AppError } from "../utils/AppError";

/**
 * Valida el body de la peticion contra un schema de Zod.
 * Si es valido, reemplaza req.body con los datos parseados (con defaults aplicados).
 */
export function validateBody(schema: ZodSchema) {
  return (req: Request, _res: Response, next: NextFunction) => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      return next(
        new AppError("Datos invalidos", 422, result.error.flatten().fieldErrors)
      );
    }
    req.body = result.data;
    next();
  };
}
