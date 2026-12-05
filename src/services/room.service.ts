import { ICreateRoomDTO, IUpdateRoomDTO } from '../dtos/room.dto';
import { DomainError } from '../errors/domain.error';
import { Room, RoomRepository } from '../repositories/room.repository';

export class RoomService {
  constructor(private readonly roomRepository: RoomRepository) {}

  public async createRoom(input: ICreateRoomDTO): Promise<Room> {
    // El repositorio rechaza los nombres repetidos (409)
    return this.roomRepository.create({
      nombre: input.nombre.trim(),
      bloque: input.bloque.trim(),
      capacidadPcs: input.capacidadPcs
    });
  }

  public async getRooms(): Promise<Room[]> {
    return this.roomRepository.findAll();
  }

  public async updateRoom(id: string, input: IUpdateRoomDTO): Promise<Room> {
    const updated = await this.roomRepository.update(id, {
      nombre: input.nombre?.trim(),
      bloque: input.bloque?.trim(),
      capacidadPcs: input.capacidadPcs,
      estado: input.estado
    });
    if (!updated) {
      throw new DomainError('NOT_FOUND', `No existe un ambiente con identificador ${id}.`);
    }
    return updated;
  }
}