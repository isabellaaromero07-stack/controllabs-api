import { ICreateIncidentDTO, IncidentStatus } from '../dtos/incident.dto';
import { DomainError } from '../errors/domain.error';
import { EquipmentRepository } from '../repositories/equipment.repository';
import {
  Incident,
  IncidentFilters,
  IncidentRepository
} from '../repositories/incident.repository';
import { UserRepository } from '../repositories/user.repository';

// Orden del flujo: PENDIENTE -> EN_PROCESO -> RESUELTA. Solo se avanza, no se retrocede.
const STATUS_ORDER: Record<IncidentStatus, number> = {
  PENDIENTE: 0,
  EN_PROCESO: 1,
  RESUELTA: 2
};

export class IncidentService {
  constructor(
    private readonly incidentRepository: IncidentRepository,
    private readonly equipmentRepository: EquipmentRepository,
    private readonly userRepository: UserRepository
  ) {}

  public async createIncident(input: ICreateIncidentDTO): Promise<Incident> {
    const equipmentId = input.equipmentId.toLowerCase();
    const reportedBy = input.reportedBy.toLowerCase();

    const equipment = await this.equipmentRepository.findById(equipmentId);
    if (!equipment) {
      throw new DomainError(
        'NOT_FOUND',
        `No existe un equipo con identificador ${equipmentId}.`
      );
    }

    const reporter = await this.userRepository.findById(reportedBy);
    if (!reporter) {
      throw new DomainError(
        'NOT_FOUND',
        `No existe un usuario con identificador ${reportedBy}.`
      );
    }
    if (!reporter.activo) {
      throw new DomainError(
        'CONFLICT',
        `El usuario ${reporter.nombre} está inactivo y no puede reportar novedades.`
      );
    }

    return this.incidentRepository.create({
      equipmentId,
      reportedBy,
      descripcion: input.descripcion.trim(),
      prioridad: input.prioridad
    });
  }

  public async getIncidents(filters: IncidentFilters = {}): Promise<Incident[]> {
    return this.incidentRepository.findAll(filters);
  }

  public async updateIncidentStatus(
    id: string,
    newStatus: IncidentStatus
  ): Promise<Incident> {
    const current = await this.incidentRepository.findById(id);
    if (!current) {
      throw new DomainError('NOT_FOUND', `No existe una novedad con identificador ${id}.`);
    }

    if (STATUS_ORDER[newStatus] <= STATUS_ORDER[current.estado]) {
      throw new DomainError(
        'CONFLICT',
        `No se puede pasar una novedad de ${current.estado} a ${newStatus}. Solo se avanza en el flujo PENDIENTE -> EN_PROCESO -> RESUELTA.`
      );
    }

    // Actualización condicional: falla si otra petición cambió el estado mientras tanto
    const updated = await this.incidentRepository.updateStatus(
      id,
      current.estado,
      newStatus
    );
    if (!updated) {
      throw new DomainError(
        'CONFLICT',
        'El estado de la novedad cambió mientras se procesaba la solicitud.'
      );
    }
    return updated;
  }
}