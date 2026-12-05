import { randomUUID } from 'crypto';
import { ICreateEquipmentDTO, IUpdateEquipmentDTO } from '../dtos/equipment.dto';
import { DomainError } from '../errors/domain.error';
import {
  Equipment,
  EquipmentFilters,
  EquipmentRepository
} from './equipment.repository';

export class InMemoryEquipmentRepository implements EquipmentRepository {
  private readonly equipment = new Map<string, Equipment>();

  public async create(input: ICreateEquipmentDTO): Promise<Equipment> {
    // Igual que las restricciones UNIQUE de la tabla equipment
    const duplicated = Array.from(this.equipment.values()).some(
      (item) =>
        item.placaSena === input.placaSena ||
        item.codigoActivo === input.codigoActivo
    );
    if (duplicated) {
      throw new DomainError(
        'CONFLICT',
        'Ya existe un equipo con esa placa SENA o ese código de activo.'
      );
    }

    // Todo equipo nuevo nace OPERATIVO (el valor por defecto de la tabla equipment)
    const item: Equipment = {
      id: randomUUID(),
      placaSena: input.placaSena,
      codigoActivo: input.codigoActivo,
      tipo: input.tipo,
      roomId: input.roomId,
      estado: 'OPERATIVO'
    };
    this.equipment.set(item.id, item);
    return { ...item };
  }

  public async findAll(filters: EquipmentFilters = {}): Promise<Equipment[]> {
    return Array.from(this.equipment.values())
      .filter((item) => !filters.roomId || item.roomId === filters.roomId)
      .filter((item) => !filters.estado || item.estado === filters.estado)
      .map((item) => ({ ...item }));
  }

  public async findById(id: string): Promise<Equipment | null> {
    const item = this.equipment.get(id);
    return item ? { ...item } : null;
  }

  public async update(
    id: string,
    input: IUpdateEquipmentDTO
  ): Promise<Equipment | null> {
    const item = this.equipment.get(id);
    if (!item) {
      return null;
    }

    // Solo cambian los campos que llegaron (PATCH): los undefined conservan su valor
    const updated: Equipment = {
      ...item,
      estado: input.estado ?? item.estado,
      roomId: input.roomId ?? item.roomId
    };
    this.equipment.set(id, updated);
    return { ...updated };
  }
}