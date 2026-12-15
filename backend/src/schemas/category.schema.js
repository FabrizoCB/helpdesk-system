import { z } from 'zod';

const nombreCategoria = z.string({
    error: 'El nombre de la categoria es requerido',
})
    .trim()
    .min(3, 'El nombre debe tener al menos 3 caracteres')
    .max(50, 'El nombre no puede superar los 50 caracteres')
    .regex(/\p{L}/u,'El nombre debe contener al menos una letra');

export const createCategorySchema = z.object({
    nombre: nombreCategoria,
});

export const updateCategorySchema = z.object({
    nombre: nombreCategoria,
});

export const categoryIdSchema = z.object({
    id: z.uuid('El ID de la categoría no es válido'),
});