import { AppError } from "../errors/AppError.js";
import { prisma } from "../lib/prisma.js";
import type {
    AddToCartInput,
    UpdateCartItemInput,
} from "../validators/cartSchema.js";

async function findOrCreateActiveCart(userId: number) {
    const existing = await prisma.carritos.findFirst({
        where: { user_id: userId, estado: "active" },
        orderBy: { id_carrito: "desc" },
    });

    if (existing) {
        return existing;
    }

    return prisma.carritos.create({
        data: {
            user_id: userId,
            estado: "active",
            fecha_creacion: new Date(),
        },
    });
}

async function formatCart(cartId: number) {
    const cart = await prisma.carritos.findUnique({
        where: { id_carrito: cartId },
        include: {
            detalle_carrito: {
                orderBy: { id_detalle_carrito: "asc" },
                include: {
                    productos: {
                        include: {
                            categorias: {
                                select: {
                                    id_categoria: true,
                                    nombre: true,
                                },
                            },
                        },
                    },
                },
            },
        },
    });

    if (!cart) {
        throw new AppError("Carrito no encontrado", 404, "CART_NOT_FOUND");
    }

    const items = cart.detalle_carrito.map((detail) => {
        const unitPrice = Number(detail.productos.precio ?? 0);
        const quantity = detail.cantidad ?? 0;
        const subtotal = Number((unitPrice * quantity).toFixed(2));

        return {
            id_detalle_carrito: detail.id_detalle_carrito,
            id_producto: detail.id_producto,
            cantidad: quantity,
            precio_unitario: unitPrice,
            subtotal,
            producto: {
                id_producto: detail.productos.id_producto,
                nombre: detail.productos.nombre,
                descripcion: detail.productos.descripcion,
                precio: unitPrice,
                stock: detail.productos.stock ?? 0,
                imagen: detail.productos.imagen,
                estado: detail.productos.estado,
                categoria: detail.productos.categorias?.nombre ?? null,
            },
        };
    });

    const totalItems = items.reduce((acc, item) => acc + item.cantidad, 0);
    const total = Number(
        items.reduce((acc, item) => acc + item.subtotal, 0).toFixed(2)
    );

    return {
        id_carrito: cart.id_carrito,
        estado: cart.estado,
        fecha_creacion: cart.fecha_creacion,
        total_items: totalItems,
        total,
        items,
    };
}

function assertProductAvailable(
    product: { estado: boolean | null; stock: number | null; nombre: string | null } | null,
    requestedQuantity: number
) {
    if (!product || product.estado !== true) {
        throw new AppError(
            "El producto no existe o no está disponible",
            404,
            "PRODUCT_NOT_AVAILABLE"
        );
    }

    const availableStock = product.stock ?? 0;
    if (requestedQuantity > availableStock) {
        throw new AppError(
            `Stock insuficiente para ${product.nombre ?? "el producto"}. Disponible: ${availableStock}`,
            409,
            "INSUFFICIENT_STOCK"
        );
    }
}

export const cartService = {
    async getCart(userId: number) {
        const cart = await findOrCreateActiveCart(userId);
        return formatCart(cart.id_carrito);
    },

    async addItem(userId: number, input: AddToCartInput) {
        const product = await prisma.productos.findUnique({
            where: { id_producto: input.productId },
            select: {
                id_producto: true,
                nombre: true,
                stock: true,
                estado: true,
            },
        });

        const cart = await findOrCreateActiveCart(userId);

        const existingItem = await prisma.detalle_carrito.findUnique({
            where: {
                id_carrito_id_producto: {
                    id_carrito: cart.id_carrito,
                    id_producto: input.productId,
                },
            },
        });

        const nextQuantity = (existingItem?.cantidad ?? 0) + input.quantity;
        assertProductAvailable(product, nextQuantity);

        if (existingItem) {
            await prisma.detalle_carrito.update({
                where: { id_detalle_carrito: existingItem.id_detalle_carrito },
                data: { cantidad: nextQuantity },
            });
        } else {
            await prisma.detalle_carrito.create({
                data: {
                    id_carrito: cart.id_carrito,
                    id_producto: input.productId,
                    cantidad: nextQuantity,
                },
            });
        }

        return formatCart(cart.id_carrito);
    },

    async updateItemQuantity(
        userId: number,
        itemId: number,
        input: UpdateCartItemInput
    ) {
        const cart = await findOrCreateActiveCart(userId);

        const item = await prisma.detalle_carrito.findFirst({
            where: {
                id_detalle_carrito: itemId,
                id_carrito: cart.id_carrito,
            },
            include: {
                productos: {
                    select: {
                        nombre: true,
                        stock: true,
                        estado: true,
                    },
                },
            },
        });

        if (!item) {
            throw new AppError(
                "El producto no se encuentra en tu carrito",
                404,
                "CART_ITEM_NOT_FOUND"
            );
        }

        assertProductAvailable(item.productos, input.quantity);

        await prisma.detalle_carrito.update({
            where: { id_detalle_carrito: item.id_detalle_carrito },
            data: { cantidad: input.quantity },
        });

        return formatCart(cart.id_carrito);
    },

    async removeItem(userId: number, itemId: number) {
        const cart = await findOrCreateActiveCart(userId);

        const item = await prisma.detalle_carrito.findFirst({
            where: {
                id_detalle_carrito: itemId,
                id_carrito: cart.id_carrito,
            },
            select: { id_detalle_carrito: true },
        });

        if (!item) {
            throw new AppError(
                "El producto no se encuentra en tu carrito",
                404,
                "CART_ITEM_NOT_FOUND"
            );
        }

        await prisma.detalle_carrito.delete({
            where: { id_detalle_carrito: item.id_detalle_carrito },
        });

        return formatCart(cart.id_carrito);
    },

    async clearCart(userId: number) {
        const cart = await findOrCreateActiveCart(userId);

        await prisma.detalle_carrito.deleteMany({
            where: { id_carrito: cart.id_carrito },
        });

        return formatCart(cart.id_carrito);
    },
};
