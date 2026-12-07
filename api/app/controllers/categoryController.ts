import type { Request, Response } from "express";
import type { CategoryQueryInput } from "../schemas/category.schema.js";
import { categoryService } from "../services/categoryService.js";
import { successResponse } from "../utils/apiResponse.js";
import type {
    CreateCategoryInput,
    UpdateCategoryInput,
} from "../validators/categorySchema.js";

export const categoryController = {
    async listCategories(_req: Request, res: Response) {
        const query = (res.locals.validated?.query as CategoryQueryInput | undefined) ?? {
            includeInactive: false,
        };
        const categories = await categoryService.listCategories(
            query.includeInactive
        );
        return successResponse(res, categories);
    },

    async getCategoryById(_req: Request, res: Response) {
        const { id } = res.locals.validated.params as { id: number };
        const category = await categoryService.getCategoryById(id);
        return successResponse(res, category);
    },

    async createCategory(_req: Request, res: Response) {
        const input = res.locals.validated.body as CreateCategoryInput;
        const category = await categoryService.createCategory(input);
        return successResponse(
            res,
            category,
            201,
            "Categoría creada correctamente"
        );
    },

    async updateCategory(_req: Request, res: Response) {
        const { id } = res.locals.validated.params as { id: number };
        const input = res.locals.validated.body as UpdateCategoryInput;
        const category = await categoryService.updateCategory(id, input);
        return successResponse(
            res,
            category,
            200,
            "Categoría actualizada correctamente"
        );
    },

    async deleteCategory(_req: Request, res: Response) {
        const { id } = res.locals.validated.params as { id: number };
        const category = await categoryService.deleteCategory(id);
        return successResponse(
            res,
            category,
            200,
            category.deleted
                ? "Categoría eliminada correctamente"
                : "Categoría desactivada correctamente"
        );
    },
};
