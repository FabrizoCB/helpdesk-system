export const validate = (schema, source = 'body') => (req, res, next) => {
    const resultado = schema.safeParse(req[source]);

    if (!resultado.success) {
        return res.status(400).json({
            mensaje: 'Datos invalidos',
            errores: resultado.error.issues.map((e) => ({
                campo: e.path.join('.'),
                detalle: e.message,
            })),
        });
    }

    req[source] = resultado.data;
    next();
};