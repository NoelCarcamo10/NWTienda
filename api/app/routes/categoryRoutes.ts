import { Router } from "express";
import { categoryController } from "../controllers/categoryController.js";
import { authenticate } from "../middlewares/authenticate.js";
import { requirePermission } from "../middlewares/requirePermiso.js";
import { validateRequest } from "../middlewares/validateRequest.js";
import { categoryQuerySchema } from "../schemas/category.schema.js";
import { idSchema } from "../schemas/common.schema.js";
import {
    createCategorySchema,
    updateCategorySchema,
} from "../validators/categorySchema.js";

const categoryRouter = Router();

categoryRouter.get(
    "/",
    validateRequest({ query: categoryQuerySchema }),
    categoryController.listCategories
);

categoryRouter.get(
    "/:id",
    validateRequest({ params: idSchema }),
    categoryController.getCategoryById
);

categoryRouter.post(
    "/",
    authenticate,
    requirePermission("categories.create"),
    validateRequest({ body: createCategorySchema }),
    categoryController.createCategory
);

categoryRouter.patch(
    "/:id",
    authenticate,
    requirePermission("categories.update"),
    validateRequest({ params: idSchema, body: updateCategorySchema }),
    categoryController.updateCategory
);

categoryRouter.put(
    "/:id",
    authenticate,
    requirePermission("categories.update"),
    validateRequest({ params: idSchema, body: updateCategorySchema }),
    categoryController.updateCategory
);

categoryRouter.delete(
    "/:id",
    authenticate,
    requirePermission("categories.delete"),
    validateRequest({ params: idSchema }),
    categoryController.deleteCategory
);

export default categoryRouter;
