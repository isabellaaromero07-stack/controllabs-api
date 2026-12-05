import { randomUUID } from 'crypto';
import { ICreateUserDTO, IUpdateUserDTO } from '../dtos/user.dto';
import { DomainError } from '../errors/domain.error';
import { User, UserRepository } from './user.repository';

export class InMemoryUserRepository implements UserRepository {
  private readonly users = new Map<string, User>();

  public async create(input: ICreateUserDTO): Promise<User> {
    // Igual que la restricción UNIQUE de la tabla users: el correo no puede repetirse
    const emailInUse = Array.from(this.users.values()).some(
      (user) => user.email === input.email
    );
    if (emailInUse) {
      throw new DomainError('CONFLICT', 'Ya existe un usuario con ese correo.');
    }

    const user: User = {
      id: randomUUID(),
      email: input.email,
      nombre: input.nombre,
      rol: input.rol,
      activo: true,
      createdAt: new Date().toISOString()
    };
    this.users.set(user.id, user);
    return { ...user };
  }

  public async findAll(): Promise<User[]> {
    return Array.from(this.users.values()).map((user) => ({ ...user }));
  }

  public async findById(id: string): Promise<User | null> {
    const user = this.users.get(id);
    return user ? { ...user } : null;
  }

  public async update(id: string, input: IUpdateUserDTO): Promise<User | null> {
    const user = this.users.get(id);
    if (!user) {
      return null;
    }

    // Solo cambian los campos que llegaron (PATCH): los undefined conservan su valor
    const updated: User = {
      ...user,
      rol: input.rol ?? user.rol,
      activo: input.activo ?? user.activo
    };
    this.users.set(id, updated);
    return { ...updated };
  }
}