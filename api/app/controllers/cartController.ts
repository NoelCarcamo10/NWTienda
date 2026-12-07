import type { Request, Response } from "express";
import { AppError } from "../errors/AppError.js";
import { cartService } from "../services/cartService.js";
import { successResponse } from "../utils/apiResponse.js";
import type {
    AddToCartInput,
    CartItemIdParam,
    UpdateCartItemInput,
} from "../validators/cartSchema.js";

function getAuthenticatedUserId(res: Response): number {
    const userId = res.locals.auth?.userId as number | undefined;
    if (!userId) {
        throw new AppError("Autenticación requerida", 401, "UNAUTHORIZED");
    }
    return userId;
}

export const cartController = {
    async createCart(_req: Request, res: Response) {
        const userId = getAuthenticatedUserId(res);
        const cart = await cartService.createCart(userId);
        return successResponse(res, cart, 201, "Carrito listo");
    },

    async getCart(_req: Request, res: Response) {
        const userId = getAuthenticatedUserId(res);
        const cart = await cartService.getCart(userId);
        return successResponse(res, cart);
    },

    async addItem(_req: Request, res: Response) {
        const userId = getAuthenticatedUserId(res);
        const input = res.locals.validated.body as AddToCartInput;
        const cart = await cartService.addItem(userId, input);
        return successResponse(
            res,
            cart,
            201,
            "Producto agregado al carrito"
        );
    },

    async updateItem(_req: Request, res: Response) {
        const userId = getAuthenticatedUserId(res);
        const { itemId } = res.locals.validated.params as CartItemIdParam;
        const input = res.locals.validated.body as UpdateCartItemInput;
        const cart = await cartService.updateItemQuantity(userId, itemId, input);
        return successResponse(
            res,
            cart,
            200,
            "Cantidad actualizada en el carrito"
        );
    },

    async removeItem(_req: Request, res: Response) {
        const userId = getAuthenticatedUserId(res);
        const { itemId } = res.locals.validated.params as CartItemIdParam;
        const cart = await cartService.removeItem(userId, itemId);
        return successResponse(
            res,
            cart,
            200,
            "Producto eliminado del carrito"
        );
    },

    async clearCart(_req: Request, res: Response) {
        const userId = getAuthenticatedUserId(res);
        const cart = await cartService.clearCart(userId);
        return successResponse(res, cart, 200, "Carrito vaciado");
    },
};
