import { Router } from 'express';
import { DashboardController } from '../controllers/dashboard.controller';
import { authenticate, authorize } from '../middlewares/auth.middleware';

const router = Router();

// Panel de control: solo ADMIN
router.get('/summary', authenticate, authorize('ADMIN'), DashboardController.getSummary);

export default router;