import { Request, Response, NextFunction, RequestHandler } from "express";

/**
 * Envuelve un controlador async para que cualquier error caiga
 * automaticamente en el middleware de manejo de errores (next(err)),
 * sin necesidad de try/catch en cada controlador.
 */
export function asyncHandler(
  fn: (req: Request, res: Response, next: NextFunction) => Promise<any>
): RequestHandler {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}
