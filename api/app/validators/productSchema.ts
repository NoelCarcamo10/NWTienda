import { z } from "zod";

export const createProductSchema = z.strictObject({
    id_categoria: z.coerce.number().int().positive(),
    nombre: z.string().trim().min(2).max(150),
    descripcion: z.string().trim().max(2000).optional().nullable(),
    precio: z.coerce.number().positive().max(99999999.99),
    stock: z.coerce.number().int().min(0).default(0),
    imagen: z.string().trim().max(255).optional().nullable(),
    estado: z.boolean().default(true),
});

export const updateProductSchema = createProductSchema
    .partial()
    .refine(
        (data) => Object.keys(data).length > 0,
        "Debes enviar al menos un campo para actualizar"
    );

export type CreateProductInput = z.infer<typeof createProductSchema>;
export type UpdateProductInput = z.infer<typeof updateProductSchema>;
