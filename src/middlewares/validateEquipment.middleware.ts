import { Request, Response, NextFunction } from 'express';
import {
  EQUIPMENT_STATUSES,
  EQUIPMENT_TYPES,
  EquipmentStatus,
  EquipmentType,
  ICreateEquipmentDTO,
  IUpdateEquipmentDTO
} from '../dtos/equipment.dto';

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const isUuid = (value: unknown): value is string =>
  typeof value === 'string' && UUID_REGEX.test(value);

const isText = (value: unknown, maxLength: number): value is string =>
  typeof value === 'string' && value.trim() !== '' && value.length <= maxLength;

const isEquipmentType = (value: unknown): value is EquipmentType =>
  typeof value === 'string' && EQUIPMENT_TYPES.some((type) => type === value);

const isEquipmentStatus = (value: unknown): value is EquipmentStatus =>
  typeof value === 'string' &&
  EQUIPMENT_STATUSES.some((status) => status === value);

const isCreateEquipmentDTO = (value: unknown): value is ICreateEquipmentDTO => {
  if (!isRecord(value)) {
    return false;
  }

  const allowedFields = ['placaSena', 'codigoActivo', 'tipo', 'roomId'];
  return (
    Object.keys(value).every((key) => allowedFields.includes(key)) &&
    isText(value.placaSena, 50) &&
    isText(value.codigoActivo, 100) &&
    isEquipmentType(value.tipo) &&
    isUuid(value.roomId)
  );
};

const isUpdateEquipmentDTO = (value: unknown): value is IUpdateEquipmentDTO => {
  if (!isRecord(value)) {
    return false;
  }

  const keys = Object.keys(value);
  const allowedFields = ['estado', 'roomId'];

  // Debe venir al menos un campo y todos deben ser conocidos
  if (keys.length === 0 || !keys.every((key) => allowedFields.includes(key))) {
    return false;
  }
  if ('estado' in value && !isEquipmentStatus(value.estado)) {
    return false;
  }
  if ('roomId' in value && !isUuid(value.roomId)) {
    return false;
  }
  return true;
};

export const validateCreateEquipmentPayload = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const body: unknown = req.body;

  if (!isCreateEquipmentDTO(body)) {
    res.status(400).json({
      success: false,
      error: 'Datos del equipo inválidos. Envía placaSena, codigoActivo, tipo y roomId (UUID válido).'
    });
    return;
  }

  next();
};

export const validateUpdateEquipmentPayload = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const body: unknown = req.body;

  if (!isUpdateEquipmentDTO(body)) {
    res.status(400).json({
      success: false,
      error: 'Datos de actualización inválidos. Envía al menos estado (OPERATIVO, MANTENIMIENTO o FUERA_DE_SERVICIO) o roomId (UUID válido).'
    });
    return;
  }

  next();
};

// Filtros opcionales del listado: ?roomId=<UUID>&estado=<ESTADO>
export const validateEquipmentSearchQuery = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const query: Record<string, unknown> = { ...req.query };
  const allowedFields = ['roomId', 'estado'];

  const isValid =
    Object.keys(query).every((key) => allowedFields.includes(key)) &&
    (query.roomId === undefined || isUuid(query.roomId)) &&
    (query.estado === undefined || isEquipmentStatus(query.estado));

  if (!isValid) {
    res.status(400).json({
      success: false,
      error: 'Filtros inválidos. roomId debe ser un UUID válido y estado debe ser OPERATIVO, MANTENIMIENTO o FUERA_DE_SERVICIO.'
    });
    return;
  }

  next();
};