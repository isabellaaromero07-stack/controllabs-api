import { prisma } from '../config/prisma';
import { ICreateIncidentDTO } from '../dtos/incident.dto';
import { DomainError } from '../errors/domain.error';
import {
  Incident,
  IncidentFilters,
  IncidentRepository
} from './incident.repository';
import { IncidentPriority, IncidentStatus } from '../dtos/incident.dto';

export class PrismaIncidentRepository implements IncidentRepository {
  private validateUUID(id: string, field: string): void {
    const uuidRegex =
      /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

    if (!uuidRegex.test(id)) {
      throw new DomainError(
        'VALIDATION_ERROR',
        `El campo ${field} debe contener un UUID válido.`
      );
    }
  }

  public async create(input: ICreateIncidentDTO): Promise<Incident> {
    this.validateUUID(input.equipmentId, 'equipmentId');
    this.validateUUID(input.reportedBy, 'reportedBy');

    try {
      const incident = await prisma.incident.create({
        data: {
          equipmentId: input.equipmentId,
          reportedBy: input.reportedBy,
          descripcion: input.descripcion,
          prioridad: input.prioridad
        }
      });

      return this.toIncident(incident);
    } catch (error: unknown) {
      if (
        typeof error === 'object' &&
        error !== null &&
        'code' in error &&
        error.code === 'P2003'
      ) {
        throw new DomainError(
          'NOT_FOUND',
          'El equipo o usuario indicado no existe.'
        );
      }

      throw error;
    }
  }

  public async findAll(
    filters: IncidentFilters = {}
  ): Promise<Incident[]> {
    if (filters.equipmentId) {
      this.validateUUID(filters.equipmentId, 'equipmentId');
    }

    const incidents = await prisma.incident.findMany({
      where: {
        ...(filters.estado && { estado: filters.estado }),
        ...(filters.prioridad && { prioridad: filters.prioridad }),
        ...(filters.equipmentId && {
          equipmentId: filters.equipmentId
        })
      },
      orderBy: { createdAt: 'desc' }
    });

    return incidents.map((incident) => this.toIncident(incident));
  }

  public async findById(id: string): Promise<Incident | null> {
    const bigintId = this.toBigInt(id);

    const incident = await prisma.incident.findUnique({
      where: { id: bigintId }
    });

    return incident ? this.toIncident(incident) : null;
  }

  public async updateStatus(
    id: string,
    expectedStatus: IncidentStatus,
    status: IncidentStatus
  ): Promise<Incident | null> {
    const bigintId = this.toBigInt(id);

    const result = await prisma.incident.updateMany({
      where: {
        id: bigintId,
        estado: expectedStatus
      },
      data: { estado: status }
    });

    if (result.count === 0) {
      return null;
    }

    const updated = await prisma.incident.findUnique({
      where: { id: bigintId }
    });

    return updated ? this.toIncident(updated) : null;
  }

  private toBigInt(id: string): bigint {
    if (!/^[1-9]\d*$/.test(id)) {
      throw new DomainError(
        'VALIDATION_ERROR',
        'El identificador de la novedad debe ser un entero positivo.'
      );
    }

    return BigInt(id);
  }

  private toIncident(incident: {
    id: bigint;
    equipmentId: string;
    reportedBy: string;
    descripcion: string;
    prioridad: string;
    estado: string;
    createdAt: Date;
  }): Incident {
    return {
      id: incident.id.toString(),
      equipmentId: incident.equipmentId,
      reportedBy: incident.reportedBy,
      descripcion: incident.descripcion,
      prioridad: incident.prioridad as IncidentPriority,
      estado: incident.estado as IncidentStatus,
      createdAt: incident.createdAt.toISOString()
    };
  }
}