import express from 'express';
import authRoutes from './routes/auth.routes.js';
import categoryRoutes from './routes/category.routes.js';
import { errorHandler } from './middlewares/errorHandler.js';

const app = express();

app.use(express.json());

app.get('/api/health',(req, res) => {
    res.json({ status: 'ok', mensaje: 'API funcionando'});
});

app.use('/api/auth', authRoutes);
app.use('/api/categorias', categoryRoutes);

app.use(errorHandler);

export default app;