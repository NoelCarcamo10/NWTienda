import { z } from "zod";

export const addToCartSchema = z.strictObject({
    productId: z.coerce.number().int().positive(),
    quantity: z.coerce.number().int().min(1).max(99).default(1),
});

export const updateCartItemSchema = z.strictObject({
    quantity: z.coerce.number().int().min(1).max(99),
});

export const cartItemIdParamSchema = z.object({
    itemId: z.coerce.number().int().positive(),
});

export type AddToCartInput = z.infer<typeof addToCartSchema>;
export type UpdateCartItemInput = z.infer<typeof updateCartItemSchema>;
export type CartItemIdParam = z.infer<typeof cartItemIdParamSchema>;
