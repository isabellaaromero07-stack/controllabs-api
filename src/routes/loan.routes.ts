import { Router } from 'express';
import { LoanController } from '../controllers/loan.controller';
import { authenticate, authorize } from '../middlewares/auth.middleware';
import { validateLoanPayload } from '../middlewares/validateLoan.middleware';

const router = Router();

// Todas las rutas de préstamos exigen token
router.use(authenticate);

// Las rutas fijas (/search) van antes que las dinámicas (/:id)
router.get('/search', authorize('ADMIN', 'GUARDA', 'INSTRUCTOR'), LoanController.getLoansByFilter);
router.post('/', authorize('GUARDA'), validateLoanPayload, LoanController.createLoan);
router.put('/:id/accept', authorize('INSTRUCTOR'), LoanController.acceptLoanInventory);
router.get('/:id', authorize('ADMIN', 'GUARDA', 'INSTRUCTOR'), LoanController.getLoanById);

export default router;