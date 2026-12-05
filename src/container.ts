import { InMemoryLoanRepository } from './repositories/in-memory-loan.repository';
import { LoanService } from './services/loan.service';

// Punto de composición: crea cada repositorio una sola vez, se lo entrega a su servicio
// y exporta los servicios para los controladores. No contiene reglas ni consultas.
const loanRepository = new InMemoryLoanRepository();

export const loanService = new LoanService(loanRepository);