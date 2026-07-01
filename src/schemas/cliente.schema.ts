import { z } from "zod";

export const crearClienteSchema = z.object({
  tipoDocumento: z.string().min(1).default("CC"),
  documento: z.string().min(3, "El documento debe tener al menos 3 caracteres"),
  nombre: z.string().min(1, "El nombre es requerido"),
  apellido: z.string().min(1, "El apellido es requerido"),
  email: z.string().email("Email invalido").optional().or(z.literal("")),
  telefono: z.string().optional(),
  fechaNacimiento: z.coerce.date().optional(),
  direccion: z.string().optional(),
  activo: z.boolean().optional().default(true),
});

export const actualizarClienteSchema = crearClienteSchema.partial();

export type CrearClienteInput = z.infer<typeof crearClienteSchema>;
export type ActualizarClienteInput = z.infer<typeof actualizarClienteSchema>;
