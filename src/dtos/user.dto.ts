// Roles permitidos por la tabla users
export const USER_ROLES = ['ADMIN', 'GUARDA', 'INSTRUCTOR'] as const;
export type UserRole = (typeof USER_ROLES)[number];

export interface ICreateUserDTO {
  email: string;
  nombre: string;
  rol: UserRole;
}

// PATCH: todos los campos son opcionales, pero debe venir al menos uno
export interface IUpdateUserDTO {
  rol?: UserRole;
  activo?: boolean;
}