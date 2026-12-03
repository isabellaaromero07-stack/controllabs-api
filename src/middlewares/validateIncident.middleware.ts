import { Request, Response, NextFunction } from 'express';
import {
  ICreateIncidentDTO,
  IUpdateIncidentDTO,
  INCIDENT_PRIORITIES,
  INCIDENT_STATUSES,
  IncidentPriority,
  IncidentStatus
} from '../dtos/incident.dto';

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const isUuid = (value: unknown): value is string =>
  typeof value === 'string' && UUID_REGEX.test(value);

const isPriority = (value: unknown): value is IncidentPriority =>
  typeof value === 'string' &&
  INCIDENT_PRIORITIES.some((priority) => priority === value);

const isStatus = (value: unknown): value is IncidentStatus =>
  typeof value === 'string' &&
  INCIDENT_STATUSES.some((status) => status === value);

const isCreateIncidentDTO = (value: unknown): value is ICreateIncidentDTO => {
  if (!isRecord(value)) {
    return false;
  }

  const allowedFields = ['equipmentId', 'reportedBy', 'descripcion', 'prioridad'];
  return (
    Object.keys(value).every((key) => allowedFields.includes(key)) &&
    isUuid(value.equipmentId) &&
    isUuid(value.reportedBy) &&
    typeof value.descripcion === 'string' &&
    value.descripcion.trim() !== '' &&
    isPriority(value.prioridad)
  );
};

const isUpdateIncidentDTO = (value: unknown): value is IUpdateIncidentDTO => {
  if (!isRecord(value)) {
    return false;
  }

  // El único campo permitido es estado, y es obligatorio
  return Object.keys(value).every((key) => key === 'estado') && isStatus(value.estado);
};

export const validateCreateIncidentPayload = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const body: unknown = req.body;

  if (!isCreateIncidentDTO(body)) {
    res.status(400).json({
      success: false,
      error: 'Datos de la novedad inválidos. Envía equipmentId y reportedBy (UUID válidos), descripcion y prioridad (BAJA, MEDIA o ALTA).'
    });
    return;
  }

  next();
};

export const validateUpdateIncidentPayload = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const body: unknown = req.body;

  if (!isUpdateIncidentDTO(body)) {
    res.status(400).json({
      success: false,
      error: 'Datos de actualización inválidos. Envía estado (PENDIENTE, EN_PROCESO o RESUELTA).'
    });
    return;
  }

  next();
};

// Filtros opcionales del historial: ?estado=&prioridad=&equipmentId=
export const validateIncidentSearchQuery = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const query: Record<string, unknown> = { ...req.query };
  const allowedFields = ['estado', 'prioridad', 'equipmentId'];

  const isValid =
    Object.keys(query).every((key) => allowedFields.includes(key)) &&
    (query.estado === undefined || isStatus(query.estado)) &&
    (query.prioridad === undefined || isPriority(query.prioridad)) &&
    (query.equipmentId === undefined || isUuid(query.equipmentId));

  if (!isValid) {
    res.status(400).json({
      success: false,
      error: 'Filtros inválidos. estado: PENDIENTE, EN_PROCESO o RESUELTA; prioridad: BAJA, MEDIA o ALTA; equipmentId: UUID válido.'
    });
    return;
  }

  next();
};