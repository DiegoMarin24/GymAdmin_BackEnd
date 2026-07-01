import { z } from "zod";

export const crearPlanSchema = z.object({
  nombre: z.string().min(1, "El nombre es requerido"),
  descripcion: z.string().optional(),
  duracionDias: z.coerce.number().int().positive("La duracion debe ser un numero positivo"),
  precio: z.coerce.number().nonnegative("El precio no puede ser negativo"),
  activo: z.boolean().optional().default(true),
});

export const actualizarPlanSchema = crearPlanSchema.partial();

export type CrearPlanInput = z.infer<typeof crearPlanSchema>;
export type ActualizarPlanInput = z.infer<typeof actualizarPlanSchema>;
