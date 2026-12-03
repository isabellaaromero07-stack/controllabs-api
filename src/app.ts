import express, { Request, Response } from 'express';
import cors from 'cors';
import apiRoutes from './routes';
import { requestLogger } from './middlewares/logger.middleware';

const app = express();

// 1. Middlewares globales: cors y logger (antes del parser, para auditar también JSON malformado)
app.use(cors());
app.use(requestLogger);
app.use(express.json());

// Health Check Endpoint
app.get('/api/v1/health', (req: Request, res: Response) => {
  res.status(200).json({
    status: 'success',
    message: 'ControlLabs API operando correctamente',
    timestamp: new Date().toISOString()
  });
});

// Rutas de la API: /api/v1 + el recurso de cada router
app.use('/api/v1', apiRoutes);

export default app;