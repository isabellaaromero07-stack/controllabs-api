import { Request, Response } from 'express';
import { authService } from '../auth-container';
import { LoginDTO } from '../dtos/auth.dto';

export class AuthController {
  public static login = async (req: Request, res: Response): Promise<void> => {
    const { email, password } = req.body as LoginDTO;
    const result = await authService.login(email, password);
    res.status(200).json({ success: true, data: result });
  };

  public static me = (req: Request, res: Response): void => {
    res.status(200).json({ success: true, data: req.user });
  };
}