import { Request, Response } from 'express';
import { roomService } from '../container';
import { ICreateRoomDTO, IUpdateRoomDTO } from '../dtos/room.dto';

export class RoomController {
  public static createRoom = async (req: Request, res: Response): Promise<void> => {
    const room = await roomService.createRoom(req.body as ICreateRoomDTO);
    res.status(201).json({ success: true, data: room });
  };

  public static getRooms = async (_req: Request, res: Response): Promise<void> => {
    const rooms = await roomService.getRooms();
    res.status(200).json({ success: true, data: rooms });
  };

  public static updateRoom = async (req: Request, res: Response): Promise<void> => {
    const room = await roomService.updateRoom(
      req.params.id as string,
      req.body as IUpdateRoomDTO
    );
    res.status(200).json({ success: true, data: room });
  };
}