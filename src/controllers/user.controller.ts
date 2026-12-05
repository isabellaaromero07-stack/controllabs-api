import { Request, Response } from 'express';
import { userService } from '../container';
import { ICreateUserDTO, IUpdateUserDTO } from '../dtos/user.dto';

export class UserController {
  public static createUser = async (req: Request, res: Response): Promise<void> => {
    const user = await userService.createUser(req.body as ICreateUserDTO);
    res.status(201).json({ success: true, data: user });
  };

  public static getUsers = async (_req: Request, res: Response): Promise<void> => {
    const users = await userService.getUsers();
    res.status(200).json({ success: true, data: users });
  };

  public static getUserById = async (req: Request, res: Response): Promise<void> => {
    const user = await userService.getUserDetail(req.params.id as string);
    res.status(200).json({ success: true, data: user });
  };

  public static updateUser = async (req: Request, res: Response): Promise<void> => {
    const user = await userService.updateUser(
      req.params.id as string,
      req.body as IUpdateUserDTO
    );
    res.status(200).json({ success: true, data: user });
  };

  // Eliminación lógica: desactiva al usuario, no borra el registro
  public static deleteUser = async (req: Request, res: Response): Promise<void> => {
    const user = await userService.deactivateUser(req.params.id as string);
    res.status(200).json({ success: true, data: user });
  };
}