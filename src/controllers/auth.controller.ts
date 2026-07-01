import { Request, Response } from "express";
import bcrypt from "bcryptjs";
import { prisma } from "../config/db";
import { asyncHandler } from "../utils/asyncHandler";
import { AppError } from "../utils/AppError";
import { firmarToken } from "../utils/jwt";
import { LoginInput } from "../schemas/auth.schema";

/** POST /api/auth/login */
export const login = asyncHandler(async (req: Request, res: Response) => {
  const { email, password } = req.body as LoginInput;

  const admin = await prisma.admin.findUnique({ where: { email } });
  if (!admin || !admin.activo) {
    throw new AppError("Credenciales invalidas", 401);
  }

  const passwordValida = await bcrypt.compare(password, admin.password);
  if (!passwordValida) {
    throw new AppError("Credenciales invalidas", 401);
  }

  const token = firmarToken({ id: admin.id, email: admin.email, rol: admin.rol });

  res.json({
    success: true,
    data: {
      token,
      admin: {
        id: admin.id,
        nombre: admin.nombre,
        email: admin.email,
        rol: admin.rol,
      },
    },
  });
});

/** GET /api/auth/me — retorna el admin autenticado segun el token */
export const me = asyncHandler(async (req: Request, res: Response) => {
  const admin = await prisma.admin.findUnique({
    where: { id: req.admin!.id },
    select: { id: true, nombre: true, email: true, rol: true, activo: true, createdAt: true },
  });
  if (!admin) throw new AppError("Administrador no encontrado", 404);
  res.json({ success: true, data: admin });
});
