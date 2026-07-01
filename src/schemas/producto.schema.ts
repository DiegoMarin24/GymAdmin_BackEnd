import { z } from "zod";

export const crearProductoSchema = z.object({
  nombre: z.string().min(1, "El nombre es requerido"),
  descripcion: z.string().optional(),
  categoria: z.string().optional(),
  precio: z.coerce.number().nonnegative("El precio no puede ser negativo"),
  stock: z.coerce.number().int().nonnegative("El stock no puede ser negativo").default(0),
  activo: z.boolean().optional().default(true),
});

export const actualizarProductoSchema = crearProductoSchema.partial();

export type CrearProductoInput = z.infer<typeof crearProductoSchema>;
export type ActualizarProductoInput = z.infer<typeof actualizarProductoSchema>;
