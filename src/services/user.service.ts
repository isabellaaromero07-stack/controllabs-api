import { ICreateUserDTO, IUpdateUserDTO } from '../dtos/user.dto';
import { DomainError } from '../errors/domain.error';
import { User, UserRepository } from '../repositories/user.repository';

export class UserService {
  constructor(private readonly userRepository: UserRepository) {}

  public async createUser(input: ICreateUserDTO): Promise<User> {
    // Correo normalizado (minúsculas y sin espacios); el repositorio rechaza los repetidos (409)
    return this.userRepository.create({
      email: input.email.trim().toLowerCase(),
      nombre: input.nombre.trim(),
      rol: input.rol
    });
  }

  public async getUsers(): Promise<User[]> {
    return this.userRepository.findAll();
  }

  public async getUserDetail(id: string): Promise<User> {
    const user = await this.userRepository.findById(id);
    if (!user) {
      throw new DomainError('NOT_FOUND', `No existe un usuario con identificador ${id}.`);
    }
    return user;
  }

  public async updateUser(id: string, input: IUpdateUserDTO): Promise<User> {
    const updated = await this.userRepository.update(id, {
      rol: input.rol,
      activo: input.activo
    });
    if (!updated) {
      throw new DomainError('NOT_FOUND', `No existe un usuario con identificador ${id}.`);
    }
    return updated;
  }

  // Eliminación lógica: el usuario se desactiva (activo = false) y no se borra,
  // porque puede tener préstamos o novedades asociados.
  public async deactivateUser(id: string): Promise<User> {
    const updated = await this.userRepository.update(id, { activo: false });
    if (!updated) {
      throw new DomainError('NOT_FOUND', `No existe un usuario con identificador ${id}.`);
    }
    return updated;
  }
}