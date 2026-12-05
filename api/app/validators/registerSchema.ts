import { z } from "zod";

export const registerSchema = z.strictObject({
    first_name: z.string().trim().min(2).max(100),
    last_name: z.string().trim().min(2).max(100),
    email: z.string().trim().toLowerCase().pipe(z.email().max(255)),
    password: z
        .string()
        .min(12, "La contraseña debe tener al menos 12 caracteres")
        .refine(
            (value) => Buffer.byteLength(value, "utf8") <= 72,
            "La contraseña no puede exceder 72 bytes UTF-8"
        ),
    phone: z.string().trim().max(30).optional(),
});

export type RegisterInput = z.infer<typeof registerSchema>;
