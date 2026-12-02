import { Router } from 'express';
import { LoanController } from '../controllers/loan.controller';

const router = Router();

// Las rutas fijas (/search) van antes que las dinámicas (/:id)
router.get('/search', LoanController.getLoansByFilter);
router.post('/', LoanController.createLoan);
router.put('/:id/accept', LoanController.acceptLoanInventory);
router.get('/:id', LoanController.getLoanById);

export default router;