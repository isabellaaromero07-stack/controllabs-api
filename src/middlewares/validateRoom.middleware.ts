import { Request, Response, NextFunction } from 'express';
import {
  ICreateRoomDTO,
  IUpdateRoomDTO,
  ROOM_STATUSES,
  RoomStatus
} from '../dtos/room.dto';

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const isRoomStatus = (value: unknown): value is RoomStatus =>
  typeof value === 'string' && ROOM_STATUSES.some((status) => status === value);

const isText = (value: unknown, maxLength: number): value is string =>
  typeof value === 'string' && value.trim() !== '' && value.length <= maxLength;

const isCapacity = (value: unknown): value is number =>
  typeof value === 'number' && Number.isInteger(value) && value >= 0;

const isCreateRoomDTO = (value: unknown): value is ICreateRoomDTO => {
  if (!isRecord(value)) {
    return false;
  }

  const allowedFields = ['nombre', 'bloque', 'capacidadPcs'];
  return (
    Object.keys(value).every((key) => allowedFields.includes(key)) &&
    isText(value.nombre, 100) &&
    isText(value.bloque, 50) &&
    isCapacity(value.capacidadPcs)
  );
};

const isUpdateRoomDTO = (value: unknown): value is IUpdateRoomDTO => {
  if (!isRecord(value)) {
    return false;
  }

  const keys = Object.keys(value);
  const allowedFields = ['nombre', 'bloque', 'capacidadPcs', 'estado'];

  // Debe venir al menos un campo y todos deben ser conocidos
  if (keys.length === 0 || !keys.every((key) => allowedFields.includes(key))) {
    return false;
  }
  if ('nombre' in value && !isText(value.nombre, 100)) {
    return false;
  }
  if ('bloque' in value && !isText(value.bloque, 50)) {
    return false;
  }
  if ('capacidadPcs' in value && !isCapacity(value.capacidadPcs)) {
    return false;
  }
  if ('estado' in value && !isRoomStatus(value.estado)) {
    return false;
  }
  return true;
};

export const validateCreateRoomPayload = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const body: unknown = req.body;

  if (!isCreateRoomDTO(body)) {
    res.status(400).json({
      success: false,
      error: 'Datos del ambiente inválidos. Envía nombre, bloque y capacidadPcs (entero de 0 en adelante).'
    });
    return;
  }

  next();
};

export const validateUpdateRoomPayload = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const body: unknown = req.body;

  if (!isUpdateRoomDTO(body)) {
    res.status(400).json({
      success: false,
      error: 'Datos de actualización inválidos. Envía al menos nombre, bloque, capacidadPcs o estado (OPERATIVO, MANTENIMIENTO o INACTIVO).'
    });
    return;
  }

  next();
};