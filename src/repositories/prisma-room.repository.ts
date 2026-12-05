import { prisma } from '../config/prisma';
import { ICreateRoomDTO, IUpdateRoomDTO } from '../dtos/room.dto';
import { DomainError } from '../errors/domain.error';
import { Room, RoomRepository } from './room.repository';

export class PrismaRoomRepository implements RoomRepository {
  private validateUUID(id: string): void {
    const uuidRegex =
      /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

    if (!uuidRegex.test(id)) {
      throw new DomainError(
        'VALIDATION_ERROR',
        'El ID del ambiente debe ser un UUID válido.'
      );
    }
  }

  public async create(input: ICreateRoomDTO): Promise<Room> {
    try {
      const room = await prisma.room.create({
        data: {
          nombre: input.nombre,
          bloque: input.bloque,
          capacidadPcs: input.capacidadPcs
        }
      });

      return this.toRoom(room);
    } catch (error: unknown) {
      if (
        typeof error === 'object' &&
        error !== null &&
        'code' in error &&
        error.code === 'P2002'
      ) {
        throw new DomainError(
          'CONFLICT',
          'Ya existe un ambiente con ese nombre.'
        );
      }

      throw error;
    }
  }

  public async findAll(): Promise<Room[]> {
    const rooms = await prisma.room.findMany({
      orderBy: { nombre: 'asc' }
    });

    return rooms.map((room) => this.toRoom(room));
  }

  public async findById(id: string): Promise<Room | null> {
    this.validateUUID(id);

    const room = await prisma.room.findUnique({
      where: { id }
    });

    return room ? this.toRoom(room) : null;
  }

  public async update(
    id: string,
    input: IUpdateRoomDTO
  ): Promise<Room | null> {
    this.validateUUID(id);

    const existingRoom = await prisma.room.findUnique({
      where: { id }
    });

    if (!existingRoom) {
      return null;
    }

    try {
      const updated = await prisma.room.update({
        where: { id },
        data: {
          ...(input.nombre !== undefined && { nombre: input.nombre }),
          ...(input.bloque !== undefined && { bloque: input.bloque }),
          ...(input.capacidadPcs !== undefined && {
            capacidadPcs: input.capacidadPcs
          }),
          ...(input.estado !== undefined && { estado: input.estado })
        }
      });

      return this.toRoom(updated);
    } catch (error: unknown) {
      if (
        typeof error === 'object' &&
        error !== null &&
        'code' in error &&
        error.code === 'P2002'
      ) {
        throw new DomainError(
          'CONFLICT',
          'Ya existe un ambiente con ese nombre.'
        );
      }

      throw error;
    }
  }

  private toRoom(room: {
    id: string;
    nombre: string;
    bloque: string;
    capacidadPcs: number;
    estado: string;
  }): Room {
    return {
      id: room.id,
      nombre: room.nombre,
      bloque: room.bloque,
      capacidadPcs: room.capacidadPcs,
      estado: room.estado as Room['estado']
    };
  }
}