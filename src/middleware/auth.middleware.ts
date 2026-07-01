import { Request, Response, NextFunction } from "express";
import { verificarToken } from "../utils/jwt";
import { AppError } from "../utils/AppError";

/**
 * Verifica que la peticion incluya un token JWT valido en el header
 * Authorization: Bearer <token>. Si es valido, adjunta `req.admin`.
 */
export function requireAuth(req: Request, _res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return next(new AppError("No autorizado: token no proporcionado", 401));
  }

  const token = authHeader.split(" ")[1];

  try {
    const payload = verificarToken(token);
    req.admin = payload;
    next();
  } catch (err) {
    return next(new AppError("No autorizado: token invalido o expirado", 401));
  }
}

/** Restringe el acceso solo a administradores con un rol especifico */
export function requireRole(...rolesPermitidos: string[]) {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (!req.admin) {
      return next(new AppError("No autorizado", 401));
    }
    if (!rolesPermitidos.includes(req.admin.rol)) {
      return next(new AppError("No tienes permisos para realizar esta accion", 403));
    }
    next();
  };
}
