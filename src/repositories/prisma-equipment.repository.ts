import { prisma } from '../config/prisma';
import { ICreateEquipmentDTO, IUpdateEquipmentDTO } from '../dtos/equipment.dto';
import { DomainError } from '../errors/domain.error';
import {
  Equipment,
  EquipmentFilters,
  EquipmentRepository
} from './equipment.repository';

export class PrismaEquipmentRepository implements EquipmentRepository {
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

  public async create(input: ICreateEquipmentDTO): Promise<Equipment> {
    this.validateUUID(input.roomId, 'roomId');

    try {
      const item = await prisma.equipment.create({
        data: {
          placaSena: input.placaSena,
          codigoActivo: input.codigoActivo,
          tipo: input.tipo,
          roomId: input.roomId
        }
      });

      return this.toEquipment(item);
    } catch (error: unknown) {
      if (
        typeof error === 'object' &&
        error !== null &&
        'code' in error &&
        error.code === 'P2002'
      ) {
        throw new DomainError(
          'CONFLICT',
          'Ya existe un equipo con esa placa SENA o ese código de activo.'
        );
      }

      if (
        typeof error === 'object' &&
        error !== null &&
        'code' in error &&
        error.code === 'P2003'
      ) {
        throw new DomainError(
          'NOT_FOUND',
          'El ambiente indicado no existe.'
        );
      }

      throw error;
    }
  }

  public async findAll(
    filters: EquipmentFilters = {}
  ): Promise<Equipment[]> {
    if (filters.roomId) {
      this.validateUUID(filters.roomId, 'roomId');
    }

    const items = await prisma.equipment.findMany({
      where: {
        ...(filters.roomId && { roomId: filters.roomId }),
        ...(filters.estado && { estado: filters.estado })
      },
      orderBy: { placaSena: 'asc' }
    });

    return items.map((item) => this.toEquipment(item));
  }

  public async findById(id: string): Promise<Equipment | null> {
    this.validateUUID(id, 'id');

    const item = await prisma.equipment.findUnique({
      where: { id }
    });

    return item ? this.toEquipment(item) : null;
  }

  public async update(
    id: string,
    input: IUpdateEquipmentDTO
  ): Promise<Equipment | null> {
    this.validateUUID(id, 'id');

    if (input.roomId !== undefined) {
      this.validateUUID(input.roomId, 'roomId');
    }

    const existingItem = await prisma.equipment.findUnique({
      where: { id }
    });

    if (!existingItem) {
      return null;
    }

    try {
      const updated = await prisma.equipment.update({
        where: { id },
        data: {
          ...(input.estado !== undefined && { estado: input.estado }),
          ...(input.roomId !== undefined && { roomId: input.roomId })
        }
      });

      return this.toEquipment(updated);
    } catch (error: unknown) {
      if (
        typeof error === 'object' &&
        error !== null &&
        'code' in error &&
        error.code === 'P2003'
      ) {
        throw new DomainError(
          'NOT_FOUND',
          'El ambiente indicado no existe.'
        );
      }

      throw error;
    }
  }

  private toEquipment(item: {
    id: string;
    placaSena: string;
    codigoActivo: string;
    tipo: string;
    roomId: string;
    estado: string;
  }): Equipment {
    return {
      id: item.id,
      placaSena: item.placaSena,
      codigoActivo: item.codigoActivo,
      tipo: item.tipo as Equipment['tipo'],
      roomId: item.roomId,
      estado: item.estado as Equipment['estado']
    };
  }
}