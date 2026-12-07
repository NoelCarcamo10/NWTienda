# ApiTienda

Backend Express + TypeScript + Prisma + PostgreSQL para TiendaWeb (`api/`) y frontend React + Vite (`Web/`).

## Configuración inicial

1. Configura `api/.env` (puedes tomar como base `api/.env.example`) con `DATABASE_URL` apuntando a tu base de datos PostgreSQL y un `JWT_SECRET` de al menos 32 bytes.
2. Instala dependencias, aplica migraciones, genera el cliente Prisma, carga los datos iniciales y compila:

```powershell
cd api
npm ci
npx prisma migrate deploy
npx prisma generate
npm run prisma:seed
npm run build
```

## Endpoints disponibles

- `GET /health` — Estado de la API
- `POST /api/auth/register` — Registro de cliente (`first_name`, `last_name`, `email`, `password` min 12 chars)
- `POST /api/auth/login` — Inicio de sesión (`email`, `password`), devuelve `accessToken` JWT Bearer
- `GET /api/users/me` — Perfil, roles y permisos del usuario autenticado (`Authorization: Bearer <token>`)
- `GET /api/categories` — Lista de categorías (`includeInactive=true` opcional)
- `GET /api/categories/:id` — Detalle de una categoría
- `POST /api/categories` — Crear categoría (requiere permiso `categories.create`)
- `PATCH /api/categories/:id` / `PUT /api/categories/:id` — Actualizar categoría (requiere permiso `categories.update`)
- `DELETE /api/categories/:id` — Eliminar o desactivar categoría (requiere permiso `categories.delete`)
- `GET /api/products/categories` — Lista de categorías activas
- `GET /api/products` — Catálogo paginado (`page`, `limit`, `search`, `categoryId`, `includeInactive`)
- `GET /api/products/:id` — Detalle de un producto
- `POST /api/products` — Crear producto (requiere permiso `products.create`)
- `PATCH /api/products/:id` / `PUT /api/products/:id` — Actualizar producto (requiere permiso `products.update`)
- `DELETE /api/products/:id` — Desactivar producto (requiere permiso `products.delete`)
- `GET /api/cart` — Obtener carrito activo y factura calculada del usuario autenticado
- `POST /api/cart` — Crear o recuperar el carrito activo del usuario autenticado
- `POST /api/cart/items` — Agregar producto al carrito (`productId`, `quantity`)
- `PATCH /api/cart/items/:itemId` — Actualizar cantidad de un artículo (`quantity`)
- `DELETE /api/cart/items/:itemId` — Quitar un artículo del carrito
- `DELETE /api/cart` — Vaciar el carrito

## Ejecución

### Backend (`api/`)

```powershell
cd api
npm run dev
# o compilado:
npm run build
npm start
```

### Frontend (`Web/`)

```powershell
cd Web
npm install
npm run dev
```

Usuario administrador sembrado por `npm run prisma:seed`:
- Correo: `admin@tiendaweb.local`
- Contraseña: `AdminTienda123!`
