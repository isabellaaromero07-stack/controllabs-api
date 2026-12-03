// Estados permitidos por la tabla rooms
export const ROOM_STATUSES = ['OPERATIVO', 'MANTENIMIENTO', 'INACTIVO'] as const;
export type RoomStatus = (typeof ROOM_STATUSES)[number];

export interface ICreateRoomDTO {
  nombre: string;
  bloque: string;
  capacidadPcs: number;
}

// PATCH: todos los campos son opcionales, pero debe venir al menos uno
export interface IUpdateRoomDTO {
  nombre?: string;
  bloque?: string;
  capacidadPcs?: number;
  estado?: RoomStatus;
}