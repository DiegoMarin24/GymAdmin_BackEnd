import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import process from "process";

const prisma = new PrismaClient();

async function main() {
  const adminEmail = process.env.SEED_ADMIN_EMAIL || "admin@gym.com";
  const adminPassword = process.env.SEED_ADMIN_PASSWORD || "loquendo1";
  const adminName = process.env.SEED_ADMIN_NAME || "Administrador";

  const hashedPassword = await bcrypt.hash(adminPassword, 10);

  const admin = await prisma.admin.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      nombre: adminName,
      email: adminEmail,
      password: hashedPassword,
      rol: "SUPERADMIN",
    },
  });
  console.log(`Admin listo: ${admin.email}`);

  // Planes de ejemplo
  const planMensual = await prisma.plan.upsert({
    where: { id: "plan-mensual-seed" },
    update: {},
    create: {
      id: "plan-mensual-seed",
      nombre: "Plan Mensual",
      descripcion: "Acceso completo al gimnasio por 30 dias",
      duracionDias: 30,
      precio: 80000,
    },
  });

  const planTrimestral = await prisma.plan.upsert({
    where: { id: "plan-trimestral-seed" },
    update: {},
    create: {
      id: "plan-trimestral-seed",
      nombre: "Plan Trimestral",
      descripcion: "Acceso completo al gimnasio por 90 dias",
      duracionDias: 90,
      precio: 210000,
    },
  });

  console.log(`Planes listos: ${planMensual.nombre}, ${planTrimestral.nombre}`);

  // Cliente de ejemplo con membresia activa
  const cliente = await prisma.cliente.upsert({
    where: { documento: "1000000000" },
    update: {},
    create: {
      tipoDocumento: "CC",
      documento: "1000000000",
      nombre: "Juan",
      apellido: "Perez",
      email: "juan.perez@example.com",
      telefono: "3001234567",
    },
  });

  const hoy = new Date();
  const fechaFin = new Date(hoy);
  fechaFin.setDate(fechaFin.getDate() + 30);

  await prisma.membresia.create({
    data: {
      clienteId: cliente.id,
      planId: planMensual.id,
      fechaInicio: hoy,
      fechaFin,
      precioPagado: planMensual.precio,
      metodoPago: "Efectivo",
      estado: "ACTIVA",
    },
  });

  console.log(`Cliente de ejemplo listo: ${cliente.documento}`);

  // Producto de ejemplo
  await prisma.producto.upsert({
    where: { id: "producto-seed-1" },
    update: {},
    create: {
      id: "producto-seed-1",
      nombre: "Proteina Whey 1kg",
      descripcion: "Suplemento proteico sabor chocolate",
      categoria: "Suplementos",
      precio: 120000,
      stock: 15,
    },
  });

  console.log("Seed completado.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
