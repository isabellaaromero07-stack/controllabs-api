import { InMemoryEquipmentRepository } from './repositories/in-memory-equipment.repository';
import { InMemoryIncidentRepository } from './repositories/in-memory-incident.repository';
import { InMemoryLoanRepository } from './repositories/in-memory-loan.repository';
import { InMemoryRoomRepository } from './repositories/in-memory-room.repository';
import { InMemoryUserRepository } from './repositories/in-memory-user.repository';
import { EquipmentService } from './services/equipment.service';
import { IncidentService } from './services/incident.service';
import { LoanService } from './services/loan.service';
import { RoomService } from './services/room.service';
import { UserService } from './services/user.service';

// Punto de composición: crea cada repositorio una sola vez, se lo entrega a su servicio
// y exporta los servicios para los controladores. No contiene reglas ni consultas.
const loanRepository = new InMemoryLoanRepository();
const userRepository = new InMemoryUserRepository();
const roomRepository = new InMemoryRoomRepository();
const equipmentRepository = new InMemoryEquipmentRepository();
const incidentRepository = new InMemoryIncidentRepository();

export const loanService = new LoanService(loanRepository);
export const userService = new UserService(userRepository);
export const roomService = new RoomService(roomRepository);
export const equipmentService = new EquipmentService(
  equipmentRepository,
  roomRepository
);
export const incidentService = new IncidentService(
  incidentRepository,
  equipmentRepository,
  userRepository
);