import { ICreateRoomDTO, IUpdateRoomDTO, RoomStatus } from '../dtos/room.dto';

export interface Room {
  id: string;
  nombre: string;
  bloque: string;
  capacidadPcs: number;
  estado: RoomStatus;
}

export interface RoomRepository {
  create(input: ICreateRoomDTO): Promise<Room>;
  findAll(): Promise<Room[]>;
  findById(id: string): Promise<Room | null>;
  update(id: string, input: IUpdateRoomDTO): Promise<Room | null>;
}