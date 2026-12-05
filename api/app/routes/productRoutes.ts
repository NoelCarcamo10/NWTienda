import { Router } from "express";
import { productController } from "../controllers/productController.js";
import { authenticate } from "../middlewares/authenticate.js";
import { requirePermission } from "../middlewares/requirePermiso.js";
import { validateRequest } from "../middlewares/validateRequest.js";
import { idSchema } from "../schemas/common.schema.js";
import { productQuerySchema } from "../schemas/product.schema.js";
import {
    createProductSchema,
    updateProductSchema,
} from "../validators/productSchema.js";

const productRouter = Router();

productRouter.get("/categories", productController.listCategories);

productRouter.get(
    "/",
    validateRequest({ query: productQuerySchema }),
    productController.listProducts
);

productRouter.get(
    "/:id",
    validateRequest({ params: idSchema }),
    productController.getProductById
);

productRouter.post(
    "/",
    authenticate,
    requirePermission("products.create"),
    validateRequest({ body: createProductSchema }),
    productController.createProduct
);

productRouter.patch(
    "/:id",
    authenticate,
    requirePermission("products.update"),
    validateRequest({ params: idSchema, body: updateProductSchema }),
    productController.updateProduct
);

productRouter.put(
    "/:id",
    authenticate,
    requirePermission("products.update"),
    validateRequest({ params: idSchema, body: updateProductSchema }),
    productController.updateProduct
);

productRouter.delete(
    "/:id",
    authenticate,
    requirePermission("products.delete"),
    validateRequest({ params: idSchema }),
    productController.deleteProduct
);

export default productRouter;
