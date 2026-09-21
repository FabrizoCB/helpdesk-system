import jwt from 'jsonwebtoken';

export const autenticar = (req, res, next) => {
    const header = req.headers.authorization;

    if (!header || !header.startsWith('Bearer')) {
        return res.status(401).json({mensaje: 'token no proporcionado'});
    }
    const token = header.split(' ')[1];

    try {

        const payload = jwt.verify(token, process.env.JWT_SECRET);

        req.usuario = { id: payload.sub, role: payload.role };

        next();

    } catch (error) {
        return res.status(401).json({mensaje: 'token inválido o expirado'});
    }    
};

export const autorizar = (...rolesPermitidos) => (req, res, next) => {
    if (!rolesPermitidos.includes(req.usuario.role)) {
        return res.status(403).json({ mensaje: 'No tienes permiso'});
    }
    next();
};
