import { z } from "zod";

export const loginSchema = z.strictObject({
    email: z
        .string()
        .trim()
        .toLowerCase()
        .pipe(z.email().max(255)),

    password: z
        .string()
        .min(1, "La contraseña es obligatoria")
        .refine(
            (value) => Buffer.byteLength(value, "utf8") <= 72,
            "La contraseña no puede exceder 72 bytes UTF-8"
        ),
});

export type LoginSchema = z.infer<typeof loginSchema>;
export type LoginInput = LoginSchema;
