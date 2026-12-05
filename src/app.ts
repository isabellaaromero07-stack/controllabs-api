import express, { NextFunction, Request, Response } from 'express';
import cors from 'cors';
import apiRoutes from './routes';
import { globalErrorHandler } from './middlewares/errorHandler.middleware';
import { requestLogger } from './middlewares/logger.middleware';

const app = express();

// 1. Middlewares globales: cors y logger (antes del parser, para auditar también JSON malformado)
app.use(cors());
app.use(requestLogger);
app.use(express.json());

// 2. Health check
app.get('/api/v1/health', (req: Request, res: Response) => {
  res.status(200).json({
    status: 'success',
    message: 'ControlLabs API operando correctamente',
    timestamp: new Date().toISOString()
  });
});

// Ruta solo para comprobar el manejador global de errores (prueba D de la sesión 3)
if (process.env.NODE_ENV !== 'production') {
  app.get('/__test/error', (_req: Request, _res: Response, next: NextFunction) => {
    next(new Error('Error de prueba'));
  });
}

// 3. Rutas de la API: /api/v1 + el recurso de cada router
app.use('/api/v1', apiRoutes);

// 4. Ruta no encontrada
app.use((_req: Request, res: Response) => {
  res.status(404).json({ success: false, error: 'Ruta no encontrada.' });
});

// 5. Manejador global de errores (siempre al final)
app.use(globalErrorHandler);

export default app;