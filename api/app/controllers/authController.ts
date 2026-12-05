import type { Request, Response } from "express";
import { AppError } from "../errors/AppError.js";
import { authService } from "../services/authService.js";
import { rbacService } from "../services/rbacService.js";
import { successResponse } from "../utils/apiResponse.js";
import type { LoginInput } from "../validators/loginSchema.js";
import type { RegisterInput } from "../validators/registerSchema.js";

export const authController = {
    async register(_req: Request, res: Response) {
        const input = res.locals.validated.body as RegisterInput;
        const user = await authService.registerCustomer(input);

        return successResponse(
            res,
            user,
            201,
            "Usuario registrado correctamente"
        );
    },

    async login(_req: Request, res: Response) {
        const input = res.locals.validated.body as LoginInput;
        const session = await authService.loginUser(input);

        res.set("Cache-Control", "no-store");
        return successResponse(
            res,
            session,
            200,
            "Inicio de sesión exitoso"
        );
    },

    async getMe(_req: Request, res: Response) {
        const userId = res.locals.auth?.userId as number | undefined;

        if (!userId) {
            throw new AppError(
                "Autenticación requerida",
                401,
                "UNAUTHORIZED"
            );
        }

        const [user, permissions] = await Promise.all([
            authService.getAuthenticatedUser(userId),
            rbacService.getUserPermissions(userId),
        ]);

        res.set("Cache-Control", "no-store");
        return successResponse(
            res,
            { ...user, permissions },
            200,
            "Perfil de usuario obtenido"
        );
    },
};
