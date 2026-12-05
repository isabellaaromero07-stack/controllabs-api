import { prisma } from '../config/prisma';
import { isUserRole } from '../auth/roles';
import { ICreateUserDTO, IUpdateUserDTO } from '../dtos/user.dto';
import { DomainError } from '../errors/domain.error';
import { AuthUser, AuthUserRepository, User, UserRepository } from './user.repository';

export class PrismaUserRepository implements UserRepository, AuthUserRepository {
  private validateUUID(id: string): void {
    const uuidRegex =
      /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

    if (!uuidRegex.test(id)) {
      throw new DomainError(
        'VALIDATION_ERROR',
        'El ID del usuario debe ser un UUID válido.'
      );
    }
  }

  public async create(input: ICreateUserDTO): Promise<User> {
    try {
      const user = await prisma.user.create({
        data: {
          email: input.email,
          nombre: input.nombre,
          rol: input.rol
        }
      });

      return this.toUser(user);
    } catch (error: unknown) {
      if (
        typeof error === 'object' &&
        error !== null &&
        'code' in error &&
        error.code === 'P2002'
      ) {
        throw new DomainError(
          'CONFLICT',
          'Ya existe un usuario con ese correo.'
        );
      }

      throw error;
    }
  }

  public async findAll(): Promise<User[]> {
    const users = await prisma.user.findMany({
      orderBy: { createdAt: 'desc' }
    });

    return users.map((user) => this.toUser(user));
  }

  public async findById(id: string): Promise<User | null> {
    this.validateUUID(id);

    const user = await prisma.user.findUnique({
      where: { id }
    });

    return user ? this.toUser(user) : null;
  }

  public async update(
    id: string,
    input: IUpdateUserDTO
  ): Promise<User | null> {
    this.validateUUID(id);

    const user = await prisma.user.findUnique({
      where: { id }
    });

    if (!user) {
      return null;
    }

    const updated = await prisma.user.update({
      where: { id },
      data: {
        ...(input.rol !== undefined && { rol: input.rol }),
        ...(input.activo !== undefined && { activo: input.activo })
      }
    });

    return this.toUser(updated);
  }

  public async findByEmail(email: string): Promise<User | null> {
    const user = await prisma.user.findUnique({
      where: { email }
    });

    return user ? this.toUser(user) : null;
  }

  public async findAuthUserByEmail(email: string): Promise<AuthUser | null> {
    const user = await prisma.user.findUnique({
      where: { email }
    });

    if (!user) {
      return null;
    }

    if (!isUserRole(user.rol)) {
      throw new Error(`Rol de usuario no reconocido en la base de datos: ${user.rol}`);
    }

    return {
      id: user.id,
      email: user.email,
      nombre: user.nombre,
      rol: user.rol,
      activo: user.activo,
      passwordHash: user.passwordHash
    };
  }

  private toUser(user: {
    id: string;
    email: string;
    nombre: string;
    rol: string;
    activo: boolean;
    createdAt: Date;
  }): User {
    return {
      id: user.id,
      email: user.email,
      nombre: user.nombre,
      rol: user.rol as User['rol'],
      activo: user.activo,
      createdAt: user.createdAt.toISOString()
    };
  }
}