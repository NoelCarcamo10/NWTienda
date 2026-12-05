import { z } from "zod";
import { paginationSchema } from "./common.schema.js";

export const productQuerySchema = paginationSchema.extend({
    search: z.string().trim().max(150).optional(),
    categoryId: z.coerce.number().int().positive().optional(),
    includeInactive: z
        .enum(["true", "false"])
        .optional()
        .transform((val) => val === "true"),
});

export type ProductQueryInput = z.infer<typeof productQuerySchema>;
