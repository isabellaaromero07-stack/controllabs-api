import { randomUUID } from 'crypto';
import { ICreateRoomDTO, IUpdateRoomDTO } from '../dtos/room.dto';
import { DomainError } from '../errors/domain.error';
import { Room, RoomRepository } from './room.repository';

export class InMemoryRoomRepository implements RoomRepository {
  private readonly rooms = new Map<string, Room>();

  public async create(input: ICreateRoomDTO): Promise<Room> {
    this.assertNameAvailable(input.nombre);

    // Todo ambiente nuevo nace OPERATIVO (el valor por defecto de la tabla rooms)
    const room: Room = {
      id: randomUUID(),
      nombre: input.nombre,
      bloque: input.bloque,
      capacidadPcs: input.capacidadPcs,
      estado: 'OPERATIVO'
    };
    this.rooms.set(room.id, room);
    return { ...room };
  }

  public async findAll(): Promise<Room[]> {
    return Array.from(this.rooms.values()).map((room) => ({ ...room }));
  }

  public async findById(id: string): Promise<Room | null> {
    const room = this.rooms.get(id);
    return room ? { ...room } : null;
  }

  public async update(id: string, input: IUpdateRoomDTO): Promise<Room | null> {
    const room = this.rooms.get(id);
    if (!room) {
      return null;
    }

    if (input.nombre !== undefined) {
      this.assertNameAvailable(input.nombre, id);
    }

    // Solo cambian los campos que llegaron (PATCH): los undefined conservan su valor
    const updated: Room = {
      ...room,
      nombre: input.nombre ?? room.nombre,
      bloque: input.bloque ?? room.bloque,
      capacidadPcs: input.capacidadPcs ?? room.capacidadPcs,
      estado: input.estado ?? room.estado
    };
    this.rooms.set(id, updated);
    return { ...updated };
  }

  // Igual que la restricción UNIQUE de la tabla rooms: el nombre no puede repetirse
  private assertNameAvailable(nombre: string, ignoreId?: string): void {
    const nameInUse = Array.from(this.rooms.values()).some(
      (room) => room.nombre === nombre && room.id !== ignoreId
    );
    if (nameInUse) {
      throw new DomainError('CONFLICT', 'Ya existe un ambiente con ese nombre.');
    }
  }
}