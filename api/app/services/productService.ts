import { AppError } from "../errors/AppError.js";
import { prisma } from "../lib/prisma.js";
import type { ProductQueryInput } from "../schemas/product.schema.js";
import type {
    CreateProductInput,
    UpdateProductInput,
} from "../validators/productSchema.js";

function serializeProduct<
    T extends {
        precio: unknown;
        categorias?: { id_categoria: number; nombre: string | null } | null;
    },
>(product: T) {
    return {
        ...product,
        precio: product.precio !== null && product.precio !== undefined
            ? Number(product.precio)
            : 0,
    };
}

export const productService = {
    async listCategories() {
        return prisma.categorias.findMany({
            where: { estado: true },
            orderBy: { nombre: "asc" },
            select: {
                id_categoria: true,
                nombre: true,
                descripcion: true,
                estado: true,
            },
        });
    },

    async listProducts(query: ProductQueryInput) {
        const where = {
            ...(query.includeInactive ? {} : { estado: true }),
            ...(query.categoryId ? { id_categoria: query.categoryId } : {}),
            ...(query.search
                ? {
                      OR: [
                          {
                              nombre: {
                                  contains: query.search,
                                  mode: "insensitive" as const,
                              },
                          },
                          {
                              descripcion: {
                                  contains: query.search,
                                  mode: "insensitive" as const,
                              },
                          },
                      ],
                  }
                : {}),
        };

        const skip = (query.page - 1) * query.limit;

        const [items, total] = await Promise.all([
            prisma.productos.findMany({
                where,
                skip,
                take: query.limit,
                orderBy: { id_producto: "desc" },
                include: {
                    categorias: {
                        select: {
                            id_categoria: true,
                            nombre: true,
                        },
                    },
                },
            }),
            prisma.productos.count({ where }),
        ]);

        return {
            items: items.map(serializeProduct),
            pagination: {
                page: query.page,
                limit: query.limit,
                total,
                totalPages: Math.max(1, Math.ceil(total / query.limit)),
            },
        };
    },

    async getProductById(id: number) {
        const product = await prisma.productos.findUnique({
            where: { id_producto: id },
            include: {
                categorias: {
                    select: {
                        id_categoria: true,
                        nombre: true,
                    },
                },
            },
        });

        if (!product) {
            throw new AppError(
                "Producto no encontrado",
                404,
                "PRODUCT_NOT_FOUND"
            );
        }

        return serializeProduct(product);
    },

    async createProduct(input: CreateProductInput) {
        const category = await prisma.categorias.findUnique({
            where: { id_categoria: input.id_categoria },
            select: { id_categoria: true, estado: true },
        });

        if (!category || category.estado === false) {
            throw new AppError(
                "La categoría seleccionada no existe o está inactiva",
                404,
                "CATEGORY_NOT_FOUND"
            );
        }

        const created = await prisma.productos.create({
            data: {
                id_categoria: input.id_categoria,
                nombre: input.nombre,
                descripcion: input.descripcion ?? null,
                precio: input.precio,
                stock: input.stock,
                imagen: input.imagen ?? null,
                estado: input.estado,
                fecha_registro: new Date(),
            },
            include: {
                categorias: {
                    select: {
                        id_categoria: true,
                        nombre: true,
                    },
                },
            },
        });

        return serializeProduct(created);
    },

    async updateProduct(id: number, input: UpdateProductInput) {
        const existing = await prisma.productos.findUnique({
            where: { id_producto: id },
            select: { id_producto: true },
        });

        if (!existing) {
            throw new AppError(
                "Producto no encontrado",
                404,
                "PRODUCT_NOT_FOUND"
            );
        }

        if (input.id_categoria !== undefined) {
            const category = await prisma.categorias.findUnique({
                where: { id_categoria: input.id_categoria },
                select: { id_categoria: true, estado: true },
            });

            if (!category || category.estado === false) {
                throw new AppError(
                    "La categoría seleccionada no existe o está inactiva",
                    404,
                    "CATEGORY_NOT_FOUND"
                );
            }
        }

        const updated = await prisma.productos.update({
            where: { id_producto: id },
            data: {
                ...(input.id_categoria !== undefined && {
                    id_categoria: input.id_categoria,
                }),
                ...(input.nombre !== undefined && { nombre: input.nombre }),
                ...(input.descripcion !== undefined && {
                    descripcion: input.descripcion,
                }),
                ...(input.precio !== undefined && { precio: input.precio }),
                ...(input.stock !== undefined && { stock: input.stock }),
                ...(input.imagen !== undefined && { imagen: input.imagen }),
                ...(input.estado !== undefined && { estado: input.estado }),
            },
            include: {
                categorias: {
                    select: {
                        id_categoria: true,
                        nombre: true,
                    },
                },
            },
        });

        return serializeProduct(updated);
    },

    async deleteProduct(id: number) {
        const existing = await prisma.productos.findUnique({
            where: { id_producto: id },
            include: {
                categorias: {
                    select: {
                        id_categoria: true,
                        nombre: true,
                    },
                },
                _count: {
                    select: {
                        detalle_carrito: true,
                        detalle_ventas: true,
                    },
                },
            },
        });

        if (!existing) {
            throw new AppError(
                "Producto no encontrado",
                404,
                "PRODUCT_NOT_FOUND"
            );
        }

        const hasReferences =
            existing._count.detalle_carrito > 0 ||
            existing._count.detalle_ventas > 0;

        if (hasReferences) {
            const deactivated = await prisma.productos.update({
                where: { id_producto: id },
                data: { estado: false },
                include: {
                    categorias: {
                        select: {
                            id_categoria: true,
                            nombre: true,
                        },
                    },
                },
            });

            return {
                ...serializeProduct(deactivated),
                deleted: false,
            };
        }

        const deleted = await prisma.productos.delete({
            where: { id_producto: id },
            include: {
                categorias: {
                    select: {
                        id_categoria: true,
                        nombre: true,
                    },
                },
            },
        });

        return {
            ...serializeProduct(deleted),
            deleted: true,
        };
    },
};
