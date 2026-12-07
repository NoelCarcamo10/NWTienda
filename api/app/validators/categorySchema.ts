import { z } from "zod";

export const createCategorySchema = z.strictObject({
    nombre: z.string().trim().min(2).max(100),
    descripcion: z.string().trim().max(255).optional().nullable(),
    estado: z.boolean().default(true),
});

export const updateCategorySchema = createCategorySchema
    .partial()
    .refine(
        (data) => Object.keys(data).length > 0,
        "Debes enviar al menos un campo para actualizar"
    );

export type CreateCategoryInput = z.infer<typeof createCategorySchema>;
export type UpdateCategoryInput = z.infer<typeof updateCategorySchema>;
