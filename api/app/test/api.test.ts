import request from "supertest";
import { describe, expect, it } from "vitest";
import app from "../app.js";
import { addToCartSchema } from "../validators/cartSchema.js";
import { loginSchema } from "../validators/loginSchema.js";
import { createProductSchema } from "../validators/productSchema.js";
import { registerSchema } from "../validators/registerSchema.js";

describe("API base & middlewares", () => {
    it("GET /health responde 200 con status ok", async () => {
        const response = await request(app).get("/health");

        expect(response.status).toBe(200);
        expect(response.body.status).toBe("ok");
        expect(response.body.service).toBe("api");
    });

    it("Ruta inexistente responde 404 estructurado", async () => {
        const response = await request(app).get("/api/no-existe");

        expect(response.status).toBe(404);
        expect(response.body.success).toBe(false);
        expect(response.body.error.code).toBe("Route_Not_Found");
    });

    it("POST /api/auth/register rechaza payload inválido con 400", async () => {
        const response = await request(app)
            .post("/api/auth/register")
            .send({ email: "correo-invalido", password: "123" });

        expect(response.status).toBe(400);
        expect(response.body.success).toBe(false);
        expect(response.body.error.code).toBe("VALIDATION_ERROR");
    });

    it("GET /api/cart requiere autenticación", async () => {
        const response = await request(app).get("/api/cart");

        expect(response.status).toBe(401);
        expect(response.body.success).toBe(false);
        expect(response.body.error.code).toBe("AUTH_TOKEN_REQUIRED");
    });

    it("POST /api/products requiere autenticación", async () => {
        const response = await request(app)
            .post("/api/products")
            .send({ id_categoria: 1, nombre: "Teclado", precio: 500, stock: 5 });

        expect(response.status).toBe(401);
        expect(response.body.success).toBe(false);
        expect(response.body.error.code).toBe("AUTH_TOKEN_REQUIRED");
    });
});

describe("Validadores Zod", () => {
    it("loginSchema normaliza email y valida contraseña", () => {
        const parsed = loginSchema.parse({
            email: "  Usuario@Ejemplo.com ",
            password: "MiPasswordSegura123!",
        });

        expect(parsed.email).toBe("usuario@ejemplo.com");
    });

    it("registerSchema exige contraseña mínima de 12 caracteres", () => {
        const invalid = registerSchema.safeParse({
            first_name: "Noel",
            last_name: "Carcamo",
            email: "noel@example.com",
            password: "corta",
        });

        expect(invalid.success).toBe(false);
    });

    it("createProductSchema valida precio positivo y stock >= 0", () => {
        const valid = createProductSchema.parse({
            id_categoria: "1",
            nombre: "Mouse Pro",
            precio: "499.50",
            stock: "12",
        });

        expect(valid.id_categoria).toBe(1);
        expect(valid.precio).toBe(499.5);
        expect(valid.stock).toBe(12);
    });

    it("addToCartSchema aplica cantidad por defecto 1", () => {
        const valid = addToCartSchema.parse({ productId: 5 });
        expect(valid).toEqual({ productId: 5, quantity: 1 });
    });
});
