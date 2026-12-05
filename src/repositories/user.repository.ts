import { ICreateUserDTO, IUpdateUserDTO, UserRole } from '../dtos/user.dto';

export interface User {
  id: string;
  email: string;
  nombre: string;
  rol: UserRole;
  activo: boolean;
  createdAt: string;
}

export interface UserRepository {
  create(input: ICreateUserDTO): Promise<User>;
  findAll(): Promise<User[]>;
  findById(id: string): Promise<User | null>;
  update(id: string, input: IUpdateUserDTO): Promise<User | null>;
}