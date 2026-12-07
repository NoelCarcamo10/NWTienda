import { z } from "zod";

export const categoryQuerySchema = z.object({
    includeInactive: z
        .enum(["true", "false"])
        .optional()
        .transform((val) => val === "true"),
});

export type CategoryQueryInput = z.infer<typeof categoryQuerySchema>;
