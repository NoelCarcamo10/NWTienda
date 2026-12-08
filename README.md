# TiendaWeb

Proyecto de la clase de Negocios Web con backend en Node Express TypeScript Prisma PostgreSQL y frontend en React con Vite

## Estructura del proyecto

- `api` servidor backend con Express TypeScript Prisma y PostgreSQL
- `Web` aplicacion web en React + Vite conectada a la api

## Requisitos

- Nodejs 20 o superior
- PostgreSQL corriendo en local

## Como correr el backend (api)

1 Entrar a la carpeta del backend e instalar dependencias

```powershell
cd api
npm install
```

2 Crear el archivo `.env` tomando de base `.env.example` y poner tus datos de postgres y un `JWT_SECRET` largo (minimo 32 caracteres)

```env
DATABASE_URL="postgresql://postgres:tu_clave@localhost:5432/tiendaweb"
PORT=3000
NODE_ENV=development
JWT_SECRET="pon_aqui_una_clave_secreta_de_minimo_32_caracteres"
CORS_ORIGIN=http://localhost:5173
RATELIMIT_WINDOW_MS=900000
RATELIMIT_MAX=100
TRUST_PROXY=none
```

3 Correr las migraciones de prisma generar el cliente y cargar los datos iniciales (roles permisos admin categorias y productos de prueba)

```powershell
npx prisma migrate deploy
npx prisma generate
npm run prisma:seed
```

4 Levantar el servidor

```powershell
npm run dev
```

Tambien se puede compilar y correr en modo produccion

```powershell
npm run build
npm start
```

Para correr las pruebas del backend

```powershell
npm test
```

## Como correr el frontend (Web)

1 En otra terminal entrar a `Web` e instalar dependencias

```powershell
cd Web
npm install
```

2 Si hace falta crear `.env` en `Web` (por defecto apunta al puerto 3000)

```env
VITE_API_URL=http://localhost:3000
```

3 Levantar Vite

```powershell
npm run dev
```

La pagina abre en `http://localhost:5173` y la api corre en `http://localhost:3000`

## Usuario admin de prueba

El seed deja creado este usuario para poder probar crear editar y borrar productos y categorias

- correo `admin@tiendaweb.local`
- contraseña `AdminTienda123!`

Tambien te puedes registrar directo desde la pantalla de crear cuenta como cliente normal (solo pide nombre apellido correo y contraseña de al menos 12 caracteres)

## Lo que hace el proyecto

- Login obligatorio al entrar con opcion de iniciar sesion o crear cuenta nueva usando JWT en `localStorage`
- Catalogo de productos con busqueda filtro por categoria y ver detalle
- CRUD completo de productos y categorias para usuarios con permisos de admin
- Carrito de compras por usuario donde se puede crear carrito agregar productos sumar o restar cantidad quitar items o vaciar todo
- Factura en el carrito con subtotal por linea (`cantidad x precio`) subtotal general ISV del 15% promedio por articulo y total a pagar

## Endpoints de la api

### General
- `GET /health` estado del servidor
- `GET /debug/ip` ver ip y proxy

### Auth y usuario
- `POST /api/auth/register` registrar cliente (`first_name`, `last_name`, `email`, `password`)
- `POST /api/auth/login` iniciar sesion y obtener token Bearer
- `GET /api/users/me` datos roles y permisos del usuario logueado

### Categorias
- `GET /api/categories` listar categorias
- `GET /api/categories/:id` ver una categoria
- `POST /api/categories` crear categoria (admin)
- `PATCH /api/categories/:id` editar categoria (admin)
- `PUT /api/categories/:id` editar categoria (admin)
- `DELETE /api/categories/:id` eliminar o desactivar categoria (admin)

### Productos
- `GET /api/products/categories` categorias activas
- `GET /api/products` listar productos con filtros (`page`, `limit`, `search`, `categoryId`, `includeInactive`)
- `GET /api/products/:id` ver detalle de un producto
- `POST /api/products` crear producto (admin)
- `PATCH /api/products/:id` editar producto (admin)
- `PUT /api/products/:id` editar producto (admin)
- `DELETE /api/products/:id` eliminar o desactivar producto (admin)

### Carrito (todos requieren token Bearer)
- `GET /api/cart` ver carrito activo y factura
- `POST /api/cart` crear o traer carrito activo
- `POST /api/cart/items` agregar producto (`productId`, `quantity`)
- `PATCH /api/cart/items/:itemId` cambiar cantidad (`quantity`)
- `DELETE /api/cart/items/:itemId` quitar un producto del carrito
- `DELETE /api/cart` vaciar carrito
