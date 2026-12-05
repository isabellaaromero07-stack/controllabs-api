import {
  ICreateIncidentDTO,
  IncidentPriority,
  IncidentStatus
} from '../dtos/incident.dto';

export interface Incident extends ICreateIncidentDTO {
  id: string; // en la base de datos es un BIGINT, aquí viaja como texto
  estado: IncidentStatus;
  createdAt: string;
}

export interface IncidentFilters {
  estado?: IncidentStatus;
  prioridad?: IncidentPriority;
  equipmentId?: string;
}

export interface IncidentRepository {
  create(input: ICreateIncidentDTO): Promise<Incident>;
  findAll(filters?: IncidentFilters): Promise<Incident[]>;
  findById(id: string): Promise<Incident | null>;
  updateStatus(
    id: string,
    expectedStatus: IncidentStatus,
    status: IncidentStatus
  ): Promise<Incident | null>;
}