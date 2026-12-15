import prisma from "../config/prisma.js";
import { AppError } from "../utils/AppError.js";

export const listarCategorias = async () => {
    return await prisma.category.findMany({
        where: { activo:true },
        orderBy: { nombre: 'asc' }
    });
};

export const listarTodasCategorias = async () => {
    return await prisma.category.findMany({
        orderBy: { nombre: 'asc' }
    });
};

export const crearCategoria = async (datos) => {
    const existe = await prisma.category.findUnique({
        where: { nombre: datos.nombre }
    });
    if (existe) {
        throw new AppError('Ya existe una categoría con ese nombre', 409);
    }

    return await prisma.category.create({
        data: { nombre: datos.nombre }
    });
};


export const actualizarCategoria = async (id, datos) => {
    return await prisma.category.update({
        where: { id },
        data: datos
    });
};

export const eliminarCategoria = async (id) => {
    const categoria = await prisma.category.findUnique({
        where: { id }
    });

    if (!categoria) {
        throw new AppError('Categoría no encontrada', 404);
    }

    if (!categoria.activo) {
        throw new AppError('La categoría ya se encuentra inactiva', 409);
    }

    return await prisma.category.update({
        where: { id },
        data: { activo: false }
    });
};

export const reactivarCategoria = async (id) => {
    const categoria = await prisma.category.findUnique({
        where: { id }
    });

    if (!categoria) {
        throw new AppError('Categoría no encontrada', 404);
    }

    if (categoria.activo) {
        throw new AppError('La categoría ya se encuentra activa', 409);
    }

    return await prisma.category.update({
        where: { id },
        data: { activo: true }
    });
};