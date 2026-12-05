import { ICreateEquipmentDTO, IUpdateEquipmentDTO } from '../dtos/equipment.dto';
import { DomainError } from '../errors/domain.error';
import {
  Equipment,
  EquipmentFilters,
  EquipmentRepository
} from '../repositories/equipment.repository';
import { RoomRepository } from '../repositories/room.repository';

export class EquipmentService {
  constructor(
    private readonly equipmentRepository: EquipmentRepository,
    private readonly roomRepository: RoomRepository
  ) {}

  public async createEquipment(input: ICreateEquipmentDTO): Promise<Equipment> {
    const roomId = input.roomId.toLowerCase();
    await this.ensureRoomExists(roomId);

    // El repositorio rechaza placa o código repetidos (409)
    return this.equipmentRepository.create({
      placaSena: input.placaSena.trim(),
      codigoActivo: input.codigoActivo.trim(),
      tipo: input.tipo,
      roomId
    });
  }

  public async getEquipment(filters: EquipmentFilters = {}): Promise<Equipment[]> {
    const roomId = filters.roomId?.toLowerCase();
    if (roomId) {
      await this.ensureRoomExists(roomId);
    }
    return this.equipmentRepository.findAll({ roomId, estado: filters.estado });
  }

  public async updateEquipment(
    id: string,
    input: IUpdateEquipmentDTO
  ): Promise<Equipment> {
    // Si se cambia la ubicación, el ambiente de destino debe existir
    const roomId = input.roomId?.toLowerCase();
    if (roomId) {
      await this.ensureRoomExists(roomId);
    }

    const updated = await this.equipmentRepository.update(id, {
      estado: input.estado,
      roomId
    });
    if (!updated) {
      throw new DomainError('NOT_FOUND', `No existe un equipo con identificador ${id}.`);
    }
    return updated;
  }

  private async ensureRoomExists(roomId: string): Promise<void> {
    const room = await this.roomRepository.findById(roomId);
    if (!room) {
      throw new DomainError(
        'NOT_FOUND',
        `No existe un ambiente con identificador ${roomId}.`
      );
    }
  }
}