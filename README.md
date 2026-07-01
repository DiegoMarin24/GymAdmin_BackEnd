# Gym App — Backend

Backend para el aplicativo de gestión y administración de un gimnasio.
Stack: **Node.js + Express + TypeScript + Prisma ORM + PostgreSQL**.

## 1. Funcionalidades implementadas

- **Consulta pública** (sin login): un usuario ingresa su número de documento y
  obtiene el estado de su membresía y los **días hábiles restantes**.
- **Login de administradores** con JWT.
- **CRUD protegido** (requiere token de admin) de:
  - Clientes
  - Planes de mensualidad
  - Membresías (inscripciones/renovaciones, con cálculo automático de fecha de fin)
  - Productos

## 2. Estructura del proyecto

```
backend/
├── prisma/
│   ├── schema.prisma      # Modelo de datos
│   └── seed.ts            # Datos iniciales (admin, planes, cliente demo)
├── src/
│   ├── config/db.ts       # Cliente Prisma (singleton)
│   ├── controllers/       # Lógica de negocio por entidad
│   ├── middleware/        # auth, validación (zod), manejo de errores
│   ├── routes/            # Definición de endpoints
│   ├── schemas/           # Esquemas de validación Zod
│   ├── types/express.d.ts # Tipado extendido de Request (req.admin)
│   ├── utils/             # JWT, días hábiles, AppError, asyncHandler
│   ├── app.ts              # Configuración de Express
│   └── server.ts           # Punto de entrada
├── package.json
├── tsconfig.json
└── .env.example
```

## 3. Instalación

Requisitos: Node.js 18+, PostgreSQL 14+.

```bash
cd backend
npm install
cp .env.example .env
```

Edita `.env` con tu cadena de conexión a PostgreSQL y un `JWT_SECRET` propio:

```
DATABASE_URL="postgresql://usuario:password@localhost:5432/gym_app?schema=public"
JWT_SECRET="un_secreto_largo_y_seguro"
```

## 4. Base de datos

```bash
# Crea las tablas en PostgreSQL según prisma/schema.prisma
npx prisma migrate dev --name init

# Genera el cliente de Prisma (también se ejecuta automáticamente en migrate dev)
npx prisma generate

# Carga datos iniciales: 1 admin, 2 planes y 1 cliente de ejemplo
npm run prisma:seed
```

Las credenciales del admin sembrado salen de `.env`:
- `SEED_ADMIN_EMAIL` (default `admin@gym.com`)
- `SEED_ADMIN_PASSWORD` (default `loquendo1`)

> ⚠️ Cambia esa contraseña en producción.

## 5. Ejecutar el servidor

```bash
npm run dev      # desarrollo, con recarga automática (tsx watch)
npm run build && npm start   # producción
```

El servidor queda disponible en `http://localhost:4000` (configurable con `PORT`).
Healthcheck: `GET /health`.

## 6. Endpoints principales

### Público

| Método | Ruta | Descripción |
|---|---|---|
| GET | `/api/consulta/:documento` | Estado de membresía y días hábiles restantes |
| GET | `/api/planes` | Lista de planes (para mostrar precios) |

Respuesta de ejemplo de `/api/consulta/1000000000`:

```json
{
  "success": true,
  "data": {
    "cliente": { "nombre": "Juan", "apellido": "Perez", "documento": "1000000000" },
    "tieneMembresia": true,
    "plan": { "nombre": "Plan Mensual", "duracionDias": 30 },
    "estado": "ACTIVA",
    "fechaInicio": "2026-06-30T00:00:00.000Z",
    "fechaFin": "2026-07-30T00:00:00.000Z",
    "diasHabilesRestantes": 22,
    "diasCalendarioRestantes": 30
  }
}
```

### Autenticación

| Método | Ruta | Descripción |
|---|---|---|
| POST | `/api/auth/login` | `{ email, password }` → retorna `token` JWT |
| GET | `/api/auth/me` | Datos del admin autenticado (requiere `Authorization: Bearer <token>`) |

### CRUD protegido (requieren header `Authorization: Bearer <token>`)

| Recurso | Rutas |
|---|---|
| Clientes | `GET/POST /api/clientes`, `GET/PUT /api/clientes/:id`, `DELETE /api/clientes/:id` (desactiva), `DELETE /api/clientes/:id/permanente` |
| Planes | `GET/POST /api/planes`, `GET/PUT /api/planes/:id`, `DELETE /api/planes/:id` |
| Membresías | `GET/POST /api/membresias`, `GET/PUT /api/membresias/:id`, `DELETE /api/membresias/:id` (cancela) |
| Productos | `GET/POST /api/productos`, `GET/PUT /api/productos/:id`, `DELETE /api/productos/:id` (desactiva), `DELETE /api/productos/:id/permanente` |

Todos los listados aceptan `?page=&limit=` y filtros (`search`, `activo`, etc.) según la entidad.

## 7. Notas de diseño

- **Días hábiles**: se calculan excluyendo sábados y domingos (no festivos, ya que
  estos varían por país/región — se puede extender fácilmente agregando una tabla
  de festivos si lo necesitas).
- **Eliminar = desactivar**: clientes y productos se "eliminan" por defecto marcando
  `activo: false` para conservar el historial (hay rutas `/permanente` si de verdad
  quieres borrar el registro de la base de datos).
- **Membresías**: son un historial — cada renovación crea un nuevo registro. La
  consulta pública siempre toma la más reciente (`fechaFin` más lejana).
- **Contraseñas**: hasheadas con bcrypt, nunca se devuelven en las respuestas.

## 8. Próximos pasos sugeridos

- Construir el frontend en React + TypeScript + TailwindCSS + Shadcn/ui
  (vista pública de consulta + panel admin con login).
- Agregar tests (Jest/Vitest + supertest).
- Si lo necesitas: notificaciones de vencimiento próximo, reportes de ventas
  de productos, roles adicionales de admin, tabla de festivos para el cálculo
  de días hábiles.
