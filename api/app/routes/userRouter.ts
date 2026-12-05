import { Router } from "express";
import { authController } from "../controllers/authController.js";
import { authenticate } from "../middlewares/authenticate.js";

const userRouter = Router();

userRouter.get("/me", authenticate, authController.getMe);

export default userRouter;
