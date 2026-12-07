import { AppError } from "../errors/AppError.js";
import { prisma } from "../lib/prisma.js";
import type {
    CreateCategoryInput,
    UpdateCategoryInput,
} from "../validators/categorySchema.js";

export const categoryService = {
    async listCategories(includeInactive = false) {
        return prisma.categorias.findMany({
            where: includeInactive ? {} : { estado: true },
            orderBy: { nombre: "asc" },
            select: {
                id_categoria: true,
                nombre: true,
                descripcion: true,
                estado: true,
                _count: {
                    select: { productos: true },
                },
            },
        });
    },

    async getCategoryById(id: number) {
        const category = await prisma.categorias.findUnique({
            where: { id_categoria: id },
            select: {
                id_categoria: true,
                nombre: true,
                descripcion: true,
                estado: true,
                _count: {
                    select: { productos: true },
                },
            },
        });

        if (!category) {
            throw new AppError(
                "Categoría no encontrada",
                404,
                "CATEGORY_NOT_FOUND"
            );
        }

        return category;
    },

    async createCategory(input: CreateCategoryInput) {
        const duplicate = await prisma.categorias.findFirst({
            where: {
                nombre: { equals: input.nombre, mode: "insensitive" },
            },
            select: { id_categoria: true },
        });

        if (duplicate) {
            throw new AppError(
                "Ya existe una categoría con ese nombre",
                409,
                "CATEGORY_ALREADY_EXISTS"
            );
        }

        return prisma.categorias.create({
            data: {
                nombre: input.nombre,
                descripcion: input.descripcion ?? null,
                estado: input.estado,
            },
            select: {
                id_categoria: true,
                nombre: true,
                descripcion: true,
                estado: true,
            },
        });
    },

    async updateCategory(id: number, input: UpdateCategoryInput) {
        const existing = await prisma.categorias.findUnique({
            where: { id_categoria: id },
            select: { id_categoria: true },
        });

        if (!existing) {
            throw new AppError(
                "Categoría no encontrada",
                404,
                "CATEGORY_NOT_FOUND"
            );
        }

        if (input.nombre !== undefined) {
            const duplicate = await prisma.categorias.findFirst({
                where: {
                    id_categoria: { not: id },
                    nombre: { equals: input.nombre, mode: "insensitive" },
                },
                select: { id_categoria: true },
            });

            if (duplicate) {
                throw new AppError(
                    "Ya existe otra categoría con ese nombre",
                    409,
                    "CATEGORY_ALREADY_EXISTS"
                );
            }
        }

        return prisma.categorias.update({
            where: { id_categoria: id },
            data: {
                ...(input.nombre !== undefined && { nombre: input.nombre }),
                ...(input.descripcion !== undefined && {
                    descripcion: input.descripcion,
                }),
                ...(input.estado !== undefined && { estado: input.estado }),
            },
            select: {
                id_categoria: true,
                nombre: true,
                descripcion: true,
                estado: true,
            },
        });
    },

    async deleteCategory(id: number) {
        const existing = await prisma.categorias.findUnique({
            where: { id_categoria: id },
            select: {
                id_categoria: true,
                _count: {
                    select: { productos: true },
                },
            },
        });

        if (!existing) {
            throw new AppError(
                "Categoría no encontrada",
                404,
                "CATEGORY_NOT_FOUND"
            );
        }

        if (existing._count.productos > 0) {
            const deactivated = await prisma.categorias.update({
                where: { id_categoria: id },
                data: { estado: false },
                select: {
                    id_categoria: true,
                    nombre: true,
                    descripcion: true,
                    estado: true,
                },
            });

            return { ...deactivated, deleted: false };
        }

        const deleted = await prisma.categorias.delete({
            where: { id_categoria: id },
            select: {
                id_categoria: true,
                nombre: true,
                descripcion: true,
                estado: true,
            },
        });

        return { ...deleted, deleted: true };
    },
};
