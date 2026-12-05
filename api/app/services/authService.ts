import bcrypt from "bcryptjs";
import { AppError } from "../errors/AppError.js";
import {
    ACCESS_TOKEN_EXPIRATION_IN,
    signAccessToken,
} from "../lib/jwt.js";
import { prisma } from "../lib/prisma.js";
import type { LoginInput } from "../validators/loginSchema.js";
import type { RegisterInput } from "../validators/registerSchema.js";

const BCRYPT_COST = 12;
const DUMMY_PASSWORD_HASH = bcrypt.hashSync(
    "Unused login timing fallback",
    BCRYPT_COST
);

export const authService = {
    async registerCustomer(input: RegisterInput) {
        const passwordHash = await bcrypt.hash(input.password, BCRYPT_COST);

        return prisma.$transaction(async (tx) => {
            const customerRole = await tx.roles.findUnique({
                where: { name: "customer" },
                select: { id: true, status: true },
            });

            if (!customerRole || customerRole.status !== "active") {
                throw new AppError(
                    "El rol customer no está disponible",
                    500,
                    "ROLE_NOT_AVAILABLE"
                );
            }

            const user = await tx.users.create({
                data: {
                    first_name: input.first_name,
                    last_name: input.last_name,
                    email: input.email,
                    password_hash: passwordHash,
                    phone: input.phone ?? null,
                    status: "active",
                },
                select: {
                    id: true,
                    first_name: true,
                    last_name: true,
                    email: true,
                    phone: true,
                    created_at: true,
                },
            });

            await tx.user_roles.create({
                data: {
                    user_id: user.id,
                    role_id: customerRole.id,
                },
            });

            return {
                ...user,
                role: "customer",
            };
        });
    },

    async loginUser(input: LoginInput) {
        const user = await prisma.users.findUnique({
            where: { email: input.email },
            select: {
                id: true,
                first_name: true,
                last_name: true,
                email: true,
                password_hash: true,
                status: true,
                user_roles: {
                    where: {
                        roles: { status: "active" },
                    },
                    select: {
                        roles: {
                            select: { name: true },
                        },
                    },
                },
            },
        });

        const passwordValid = await bcrypt.compare(
            input.password,
            user?.password_hash ?? DUMMY_PASSWORD_HASH
        );

        if (!user || !passwordValid || user.status !== "active") {
            throw new AppError(
                "Correo o contraseña inválidos",
                401,
                "INVALID_CREDENTIALS"
            );
        }

        const now = new Date();
        const { count } = await prisma.users.updateMany({
            where: {
                id: user.id,
                status: "active",
                password_hash: user.password_hash,
            },
            data: { last_login_at: now, updated_at: now },
        });

        if (count === 0) {
            throw new AppError(
                "Correo o contraseña inválidos",
                401,
                "INVALID_CREDENTIALS"
            );
        }

        const roles = user.user_roles.map((assignment) => assignment.roles.name);
        const accessToken = signAccessToken(user.id);

        return {
            accessToken,
            tokenType: "Bearer" as const,
            expiresIn: ACCESS_TOKEN_EXPIRATION_IN,
            user: {
                id: user.id,
                first_name: user.first_name,
                last_name: user.last_name,
                email: user.email,
                roles,
            },
        };
    },

    async getAuthenticatedUser(userId: number) {
        const user = await prisma.users.findUnique({
            where: { id: userId },
            select: {
                id: true,
                first_name: true,
                last_name: true,
                email: true,
                phone: true,
                status: true,
                created_at: true,
                user_roles: {
                    where: {
                        roles: { status: "active" },
                    },
                    select: {
                        roles: {
                            select: { name: true },
                        },
                    },
                },
            },
        });

        if (!user || user.status !== "active") {
            throw new AppError(
                "Usuario inactivo o inexistente",
                401,
                "USER_NOT_AVAILABLE"
            );
        }

        return {
            id: user.id,
            first_name: user.first_name,
            last_name: user.last_name,
            email: user.email,
            phone: user.phone,
            status: user.status,
            created_at: user.created_at,
            roles: user.user_roles.map((assignment) => assignment.roles.name),
        };
    },
};
