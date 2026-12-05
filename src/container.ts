import { InMemoryLoanRepository } from './repositories/in-memory-loan.repository';
import { InMemoryUserRepository } from './repositories/in-memory-user.repository';
import { LoanService } from './services/loan.service';
import { UserService } from './services/user.service';

// Punto de composición: crea cada repositorio una sola vez, se lo entrega a su servicio
// y exporta los servicios para los controladores. No contiene reglas ni consultas.
const loanRepository = new InMemoryLoanRepository();
const userRepository = new InMemoryUserRepository();

export const loanService = new LoanService(loanRepository);
export const userService = new UserService(userRepository);