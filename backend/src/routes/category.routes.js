import { Router } from 'express';
import * as categoryController from '../controllers/category.controller.js';
import { validate } from '../middlewares/validate.js';
import { createCategorySchema, updateCategorySchema, categoryIdSchema } from '../schemas/category.schema.js';
import { autenticar, autorizar } from '../middlewares/auth.js';

const router = Router();

router.get('/', 
    autenticar, 
    categoryController.listar
);

router.get('/admin',
    autenticar,
    autorizar('ADMIN'),
    categoryController.listarTodas
);

router.post('/', 
    autenticar, 
    autorizar('ADMIN'), 
    validate(createCategorySchema), 
    categoryController.crear
);

router.patch('/:id', 
    autenticar, 
    autorizar('ADMIN'),
    validate(categoryIdSchema, 'params'), 
    validate(updateCategorySchema), 
    categoryController.actualizar
);

router.delete('/:id', 
    autenticar, 
    autorizar('ADMIN'),
    validate(categoryIdSchema, 'params'), 
    categoryController.eliminar
);

router.patch('/:id/reactivar',
    autenticar,
    autorizar('ADMIN'),
    validate(categoryIdSchema, 'params'),
    categoryController.reactivar
);

export default router;