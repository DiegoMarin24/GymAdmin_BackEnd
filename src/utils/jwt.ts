import jwt, { SignOptions } from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET as string;
const JWT_EXPIRES_IN = (process.env.JWT_EXPIRES_IN || "8h") as SignOptions["expiresIn"];

export interface AdminTokenPayload {
  id: string;
  email: string;
  rol: string;
}

export function firmarToken(payload: AdminTokenPayload): string {
  if (!JWT_SECRET) {
    throw new Error("JWT_SECRET no esta configurado en las variables de entorno");
  }
  return jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
}

export function verificarToken(token: string): AdminTokenPayload {
  return jwt.verify(token, JWT_SECRET) as AdminTokenPayload;
}
