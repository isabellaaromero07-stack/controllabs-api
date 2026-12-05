import { Request, Response } from 'express';
import { equipmentService } from '../container';
import {
  EquipmentStatus,
  ICreateEquipmentDTO,
  IUpdateEquipmentDTO
} from '../dtos/equipment.dto';

export class EquipmentController {
  public static createEquipment = async (req: Request, res: Response): Promise<void> => {
    const equipment = await equipmentService.createEquipment(
      req.body as ICreateEquipmentDTO
    );
    res.status(201).json({ success: true, data: equipment });
  };

  // GET /equipment  y  GET /equipment?roomId=<UUID>&estado=OPERATIVO
  public static getEquipment = async (req: Request, res: Response): Promise<void> => {
    const equipment = await equipmentService.getEquipment({
      roomId: req.query.roomId as string | undefined,
      estado: req.query.estado as EquipmentStatus | undefined
    });
    res.status(200).json({ success: true, data: equipment });
  };

  public static updateEquipment = async (req: Request, res: Response): Promise<void> => {
    const equipment = await equipmentService.updateEquipment(
      req.params.id as string,
      req.body as IUpdateEquipmentDTO
    );
    res.status(200).json({ success: true, data: equipment });
  };
}