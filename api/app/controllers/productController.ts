import type { Request, Response } from "express";
import type { ProductQueryInput } from "../schemas/product.schema.js";
import { productService } from "../services/productService.js";
import { successResponse } from "../utils/apiResponse.js";
import type {
    CreateProductInput,
    UpdateProductInput,
} from "../validators/productSchema.js";

export const productController = {
    async listCategories(_req: Request, res: Response) {
        const categories = await productService.listCategories();
        return successResponse(res, categories);
    },

    async listProducts(_req: Request, res: Response) {
        const query = res.locals.validated.query as ProductQueryInput;
        const result = await productService.listProducts(query);
        return successResponse(res, result);
    },

    async getProductById(_req: Request, res: Response) {
        const { id } = res.locals.validated.params as { id: number };
        const product = await productService.getProductById(id);
        return successResponse(res, product);
    },

    async createProduct(_req: Request, res: Response) {
        const input = res.locals.validated.body as CreateProductInput;
        const product = await productService.createProduct(input);
        return successResponse(
            res,
            product,
            201,
            "Producto creado correctamente"
        );
    },

    async updateProduct(_req: Request, res: Response) {
        const { id } = res.locals.validated.params as { id: number };
        const input = res.locals.validated.body as UpdateProductInput;
        const product = await productService.updateProduct(id, input);
        return successResponse(
            res,
            product,
            200,
            "Producto actualizado correctamente"
        );
    },

    async deleteProduct(_req: Request, res: Response) {
        const { id } = res.locals.validated.params as { id: number };
        const product = await productService.deleteProduct(id);
        return successResponse(
            res,
            product,
            200,
            "Producto desactivado correctamente"
        );
    },
};
