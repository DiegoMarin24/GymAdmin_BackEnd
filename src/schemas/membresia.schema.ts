import { z } from "zod";

export const crearMembresiaSchema = z.object({
  clienteId: z.string().uuid("clienteId invalido"),
  planId: z.string().uuid("planId invalido"),
  fechaInicio: z.coerce.date().optional(),
  metodoPago: z.string().optional(),
  observaciones: z.string().optional(),
});

export const actualizarMembresiaSchema = z.object({
  fechaInicio: z.coerce.date().optional(),
  fechaFin: z.coerce.date().optional(),
  metodoPago: z.string().optional(),
  observaciones: z.string().optional(),
  estado: z.enum(["ACTIVA", "CANCELADA"]).optional(),
});

export type CrearMembresiaInput = z.infer<typeof crearMembresiaSchema>;
export type ActualizarMembresiaInput = z.infer<typeof actualizarMembresiaSchema>;
