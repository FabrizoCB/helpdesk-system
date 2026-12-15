import * as categoryService from "../services/category.service.js";

export const listar = async (req, res) => {
    const categorias = await categoryService.listarCategorias();

    return res.status(200).json({
        data: categorias
    });
};

export const listarTodas = async (req, res) => {
    const categorias = await categoryService.listarTodasCategorias();

    return res.status(200).json({
        data: categorias
    });
};

export const crear = async (req, res) => {
    const categoria = await categoryService.crearCategoria(req.body);

    return res.status(201).json({
        mensaje: 'Categoría creada',
        data: categoria
    });
};

export const actualizar = async (req, res) => {
    const categoria = await categoryService.actualizarCategoria(
        req.params.id,
        req.body
    );

    return res.status(200).json({
        mensaje: 'Categoría actualizada',
        data: categoria
    });
};

export const eliminar = async (req, res) => {
    await categoryService.eliminarCategoria(req.params.id);

    return res.status(200).json({
        mensaje: 'Categoría desactivada'
    });
};

export const reactivar = async (req, res) => {
    const categoria = await categoryService.reactivarCategoria(
        req.params.id
    );

    return res.status(200).json({
        mensaje: 'Categoría reactivada',
        data: categoria
    });
};