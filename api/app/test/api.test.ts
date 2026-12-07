import request from "supertest";
import { describe, expect, it } from "vitest";
import app from "../app.js";
import { calculateCartInvoice } from "../services/cartService.js";
import { addToCartSchema } from "../validators/cartSchema.js";
import { createCategorySchema } from "../validators/categorySchema.js";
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

    it("POST /api/categories requiere autenticación", async () => {
        const response = await request(app)
            .post("/api/categories")
            .send({ nombre: "Periféricos" });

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

    it("registerSchema exige contraseña mínima de 12 caracteres y no acepta phone", () => {
        const invalidShort = registerSchema.safeParse({
            first_name: "Noel",
            last_name: "Carcamo",
            email: "noel@example.com",
            password: "corta",
        });
        expect(invalidShort.success).toBe(false);

        const withPhone = registerSchema.safeParse({
            first_name: "Noel",
            last_name: "Carcamo",
            email: "noel@example.com",
            password: "PasswordSegura123!",
            phone: "9999-9999",
        });
        expect(withPhone.success).toBe(false);

        const valid = registerSchema.safeParse({
            first_name: "Noel",
            last_name: "Carcamo",
            email: "noel@example.com",
            password: "PasswordSegura123!",
        });
        expect(valid.success).toBe(true);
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

    it("createCategorySchema valida nombre mínimo y estado por defecto", () => {
        const invalid = createCategorySchema.safeParse({ nombre: "A" });
        expect(invalid.success).toBe(false);

        const valid = createCategorySchema.parse({
            nombre: "  Audio Profesional  ",
            descripcion: "Micrófonos e interfaces",
        });
        expect(valid).toEqual({
            nombre: "Audio Profesional",
            descripcion: "Micrófonos e interfaces",
            estado: true,
        });
    });
});

describe("Cálculos de factura del carrito", () => {
    it("retorna ceros cuando el carrito está vacío", () => {
        expect(calculateCartInvoice([])).toEqual({
            total_items: 0,
            subtotal: 0,
            tasa_impuesto: 0.15,
            impuesto: 0,
            total: 0,
            costo_promedio_por_articulo: 0,
        });
    });

    it("calcula multiplicación, suma, ISV 15%, total y división promedio", () => {
        const invoice = calculateCartInvoice([
            { cantidad: 2, precio_unitario: 100.5 },
            { cantidad: 3, precio_unitario: 50 },
        ]);

        // 2 * 100.5 = 201, 3 * 50 = 150 -> subtotal = 351
        // impuesto 15% = 52.65 -> total = 403.65 -> promedio = 403.65 / 5 = 80.73
        expect(invoice).toEqual({
            total_items: 5,
            subtotal: 351,
            tasa_impuesto: 0.15,
            impuesto: 52.65,
            total: 403.65,
            costo_promedio_por_articulo: 80.73,
        });
    });

    it("refleja correctamente la resta al disminuir o quitar artículos", () => {
        const before = calculateCartInvoice([
            { cantidad: 3, precio_unitario: 200 },
            { cantidad: 1, precio_unitario: 100 },
        ]);
        const after = calculateCartInvoice([{ cantidad: 2, precio_unitario: 200 }]);

        expect(before.subtotal).toBe(700);
        expect(after.subtotal).toBe(400);
        expect(before.subtotal - after.subtotal).toBe(300);
        expect(after.impuesto).toBe(60);
        expect(after.total).toBe(460);
        expect(after.costo_promedio_por_articulo).toBe(230);
    });
});
