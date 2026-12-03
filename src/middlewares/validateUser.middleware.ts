import { Request, Response, NextFunction } from 'express';
import {
  ICreateUserDTO,
  IUpdateUserDTO,
  USER_ROLES,
  UserRole
} from '../dtos/user.dto';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const isUserRole = (value: unknown): value is UserRole =>
  typeof value === 'string' && USER_ROLES.some((role) => role === value);

const isCreateUserDTO = (value: unknown): value is ICreateUserDTO => {
  if (!isRecord(value)) {
    return false;
  }

  const allowedFields = ['email', 'nombre', 'rol'];
  return (
    Object.keys(value).every((key) => allowedFields.includes(key)) &&
    typeof value.email === 'string' &&
    value.email.length <= 255 &&
    EMAIL_REGEX.test(value.email) &&
    typeof value.nombre === 'string' &&
    value.nombre.trim() !== '' &&
    value.nombre.length <= 150 &&
    isUserRole(value.rol)
  );
};

const isUpdateUserDTO = (value: unknown): value is IUpdateUserDTO => {
  if (!isRecord(value)) {
    return false;
  }

  const keys = Object.keys(value);
  const allowedFields = ['rol', 'activo'];

  // Debe venir al menos un campo y todos deben ser conocidos
  if (keys.length === 0 || !keys.every((key) => allowedFields.includes(key))) {
    return false;
  }
  if ('rol' in value && !isUserRole(value.rol)) {
    return false;
  }
  if ('activo' in value && typeof value.activo !== 'boolean') {
    return false;
  }
  return true;
};

export const validateCreateUserPayload = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const body: unknown = req.body;

  if (!isCreateUserDTO(body)) {
    res.status(400).json({
      success: false,
      error: 'Datos del usuario inválidos. Envía email, nombre y rol (ADMIN, GUARDA o INSTRUCTOR).'
    });
    return;
  }

  next();
};

export const validateUpdateUserPayload = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const body: unknown = req.body;

  if (!isUpdateUserDTO(body)) {
    res.status(400).json({
      success: false,
      error: 'Datos de actualización inválidos. Envía al menos rol o activo.'
    });
    return;
  }

  next();
};