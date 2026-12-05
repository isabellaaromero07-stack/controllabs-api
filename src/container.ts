import { PrismaEquipmentRepository } from './repositories/prisma-equipment.repository';
import { PrismaIncidentRepository } from './repositories/prisma-incident.repository';
import { PrismaLoanRepository } from './repositories/prisma-loan.repository';
import { PrismaRoomRepository } from './repositories/prisma-room.repository';
import { PrismaUserRepository } from './repositories/prisma-user.repository';

import { EquipmentService } from './services/equipment.service';
import { IncidentService } from './services/incident.service';
import { LoanService } from './services/loan.service';
import { RoomService } from './services/room.service';
import { UserService } from './services/user.service';

// Punto de composición: crea los repositorios Prisma,
// los entrega a sus servicios y exporta los servicios.
const loanRepository = new PrismaLoanRepository();
const userRepository = new PrismaUserRepository();
const roomRepository = new PrismaRoomRepository();
const equipmentRepository = new PrismaEquipmentRepository();
const incidentRepository = new PrismaIncidentRepository();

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