import { ICreateIncidentDTO, IncidentStatus } from '../dtos/incident.dto';
import {
  Incident,
  IncidentFilters,
  IncidentRepository
} from './incident.repository';

export class InMemoryIncidentRepository implements IncidentRepository {
  private readonly incidents = new Map<string, Incident>();
  private nextId = 1;

  public async create(input: ICreateIncidentDTO): Promise<Incident> {
    // Toda novedad nueva nace PENDIENTE
    const incident: Incident = {
      ...input,
      id: String(this.nextId++),
      estado: 'PENDIENTE',
      createdAt: new Date().toISOString()
    };
    this.incidents.set(incident.id, incident);
    return { ...incident };
  }

  public async findAll(filters: IncidentFilters = {}): Promise<Incident[]> {
    const equipmentId = filters.equipmentId?.toLowerCase();
    return Array.from(this.incidents.values())
      .filter((item) => !filters.estado || item.estado === filters.estado)
      .filter((item) => !filters.prioridad || item.prioridad === filters.prioridad)
      .filter((item) => !equipmentId || item.equipmentId === equipmentId)
      .map((item) => ({ ...item }));
  }

  public async findById(id: string): Promise<Incident | null> {
    const incident = this.incidents.get(id);
    return incident ? { ...incident } : null;
  }

  // Actualización condicional: solo cambia si la novedad sigue en el estado esperado
  public async updateStatus(
    id: string,
    expectedStatus: IncidentStatus,
    status: IncidentStatus
  ): Promise<Incident | null> {
    const incident = this.incidents.get(id);
    if (!incident || incident.estado !== expectedStatus) {
      return null;
    }

    const updated: Incident = { ...incident, estado: status };
    this.incidents.set(id, updated);
    return { ...updated };
  }
}