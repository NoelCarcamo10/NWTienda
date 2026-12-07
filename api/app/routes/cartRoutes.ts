import { Router } from "express";
import { cartController } from "../controllers/cartController.js";
import { authenticate } from "../middlewares/authenticate.js";
import { validateRequest } from "../middlewares/validateRequest.js";
import {
    addToCartSchema,
    cartItemIdParamSchema,
    updateCartItemSchema,
} from "../validators/cartSchema.js";

const cartRouter = Router();

cartRouter.use(authenticate);

cartRouter.post("/", cartController.createCart);

cartRouter.get("/", cartController.getCart);

cartRouter.post(
    "/items",
    validateRequest({ body: addToCartSchema }),
    cartController.addItem
);

cartRouter.patch(
    "/items/:itemId",
    validateRequest({
        params: cartItemIdParamSchema,
        body: updateCartItemSchema,
    }),
    cartController.updateItem
);

cartRouter.delete(
    "/items/:itemId",
    validateRequest({ params: cartItemIdParamSchema }),
    cartController.removeItem
);

cartRouter.delete("/", cartController.clearCart);

export default cartRouter;
