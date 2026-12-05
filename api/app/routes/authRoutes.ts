import { Router } from "express";
import { authController } from "../controllers/authController.js";
import { validateRequest } from "../middlewares/validateRequest.js";
import { loginSchema } from "../validators/loginSchema.js";
import { registerSchema } from "../validators/registerSchema.js";

const authRouter = Router();

authRouter.post(
    "/register",
    validateRequest({ body: registerSchema }),
    authController.register
);

authRouter.post(
    "/login",
    validateRequest({ body: loginSchema }),
    authController.login
);

export default authRouter;
