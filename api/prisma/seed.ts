import "dotenv/config";
import bcrypt from "bcryptjs";
import { prisma } from "../app/lib/prisma.js";

async function ensureRole(name: string, description: string) {
  return prisma.roles.upsert({
    where: { name },
    update: { description, status: "active" },
    create: { name, description, status: "active" },
  });
}

async function ensurePermission(key: string, name: string, description: string) {
  return prisma.permissions.upsert({
    where: { key },
    update: { name, description },
    create: { key, name, description },
  });
}

async function main() {
  const [customerRole, adminRole] = await Promise.all([
    ensureRole("customer", "Cliente estándar de la tienda"),
    ensureRole("admin", "Administrador de catálogo y tienda"),
  ]);

  const permissionDefs = [
    ["products.read", "Ver productos", "Permite consultar el catálogo de productos"],
    ["products.create", "Crear productos", "Permite agregar nuevos productos"],
    ["products.update", "Actualizar productos", "Permite editar productos existentes"],
    ["products.delete", "Eliminar productos", "Permite desactivar o eliminar productos"],
    ["categories.read", "Ver categorías", "Permite consultar las categorías de productos"],
    ["categories.create", "Crear categorías", "Permite crear nuevas categorías"],
    ["categories.update", "Actualizar categorías", "Permite editar categorías existentes"],
    ["categories.delete", "Eliminar categorías", "Permite desactivar o eliminar categorías"],
    ["cart.manage", "Gestionar carrito", "Permite administrar el carrito de compras"],
  ] as const;

  const permissions = await Promise.all(
    permissionDefs.map(([key, name, description]) =>
      ensurePermission(key, name, description)
    )
  );

  for (const perm of permissions) {
    await prisma.role_permissions.upsert({
      where: {
        role_id_permission_id: { role_id: adminRole.id, permission_id: perm.id },
      },
      update: {},
      create: { role_id: adminRole.id, permission_id: perm.id },
    });

    if (
      perm.key === "products.read" ||
      perm.key === "categories.read" ||
      perm.key === "cart.manage"
    ) {
      await prisma.role_permissions.upsert({
        where: {
          role_id_permission_id: { role_id: customerRole.id, permission_id: perm.id },
        },
        update: {},
        create: { role_id: customerRole.id, permission_id: perm.id },
      });
    }
  }

  const adminEmail = "admin@tiendaweb.local";
  const adminUser = await prisma.users.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      first_name: "Admin",
      last_name: "TiendaWeb",
      email: adminEmail,
      password_hash: await bcrypt.hash("AdminTienda123!", 12),
      status: "active",
    },
  });

  await prisma.user_roles.upsert({
    where: {
      user_id_role_id: { user_id: adminUser.id, role_id: adminRole.id },
    },
    update: {},
    create: { user_id: adminUser.id, role_id: adminRole.id },
  });

  const existingCategories = await prisma.categorias.count();
  if (existingCategories === 0) {
    const electronics = await prisma.categorias.create({
      data: {
        nombre: "Electrónica",
        descripcion: "Dispositivos, audio y periféricos tecnológicos",
        estado: true,
      },
    });
    const accessories = await prisma.categorias.create({
      data: {
        nombre: "Accesorios",
        descripcion: "Complementos diarios para computadora y escritorio",
        estado: true,
      },
    });
    const office = await prisma.categorias.create({
      data: {
        nombre: "Hogar y Oficina",
        descripcion: "Mobiliario ligero e iluminación para espacio de trabajo",
        estado: true,
      },
    });

    const now = new Date();
    await prisma.productos.createMany({
      data: [
        {
          id_categoria: electronics.id_categoria,
          nombre: "Teclado Mecánico Compacto 75%",
          descripcion: "Switches táctiles silenciosos, retroiluminación blanca y conexión USB-C.",
          precio: 1499.0,
          stock: 18,
          estado: true,
          fecha_registro: now,
        },
        {
          id_categoria: electronics.id_categoria,
          nombre: "Mouse Inalámbrico Ergonómico",
          descripcion: "Sensor óptico de alta precisión hasta 4000 DPI y batería recargable.",
          precio: 780.0,
          stock: 25,
          estado: true,
          fecha_registro: now,
        },
        {
          id_categoria: electronics.id_categoria,
          nombre: "Audífonos Studio Monitor",
          descripcion: "Sonido balanceado con almohadillas viscoelásticas y cable desmontable.",
          precio: 2150.0,
          stock: 10,
          estado: true,
          fecha_registro: now,
        },
        {
          id_categoria: accessories.id_categoria,
          nombre: "Hub USB-C 7 en 1",
          descripcion: "HDMI 4K, lector SD/microSD, 3 puertos USB 3.0 y carga rápida PD 100W.",
          precio: 890.0,
          stock: 30,
          estado: true,
          fecha_registro: now,
        },
        {
          id_categoria: accessories.id_categoria,
          nombre: "Soporte Ajustable para Laptop",
          descripcion: "Aluminio anodizado plegable con 6 ángulos de inclinación.",
          precio: 540.0,
          stock: 22,
          estado: true,
          fecha_registro: now,
        },
        {
          id_categoria: office.id_categoria,
          nombre: "Lámpara LED de Escritorio",
          descripcion: "Control táctil de temperatura de color y brillo sin parpadeo.",
          precio: 675.0,
          stock: 14,
          estado: true,
          fecha_registro: now,
        },
      ],
    });
  }

  console.log("Seed completado correctamente.");
}

main()
  .catch((error) => {
    console.error("Error ejecutando seed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
